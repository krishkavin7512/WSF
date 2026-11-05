import os
import numpy as np
from dotenv import load_dotenv
from supabase import create_client, Client
from sklearn.cluster import DBSCAN
from shapely.geometry import MultiPoint, mapping
from shapely import concave_hull

# Load environment variables from backend-ai/.env
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))


def generate_dynamic_zones():
    """
    Fetches coordinates from the 'incidents' table, clusters them using DBSCAN
    (with Haversine distance), computes concave hulls, buffers them for street
    width, and inserts them into the 'dynamic_zones' table.
    """
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

    if not url or not key:
        print("ERROR: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env")
        return

    supabase: Client = create_client(url, key)

    print("Fetching incidents from database...")
    res = supabase.table("incidents").select("latitude,longitude").execute()
    data = res.data

    points = []
    for row in data:
        lat = row.get("latitude")
        lng = row.get("longitude")
        if lat is not None and lng is not None:
            try:
                points.append((float(lat), float(lng)))
            except (TypeError, ValueError):
                pass

    if len(points) < 3:
        print("WARNING: Not enough points to cluster (minimum 3 required). Exiting.")
        return

    print(f"FOUND {len(points)} valid incident coordinates. Running DBSCAN clustering...")

    # Haversine distance requires coordinates in radians
    pts_rad = np.radians(points)

    # 150 meters epsilon — wider radius catches sparser incident clusters
    eps_rad = 150.0 / 6371000.0

    db = DBSCAN(eps=eps_rad, min_samples=3, metric='haversine')
    labels = db.fit_predict(pts_rad)

    # Group points by cluster label
    clusters = {}
    for i, label in enumerate(labels):
        if label != -1:  # -1 = noise
            lat, lon = points[i]
            clusters.setdefault(label, []).append((lon, lat))

    if not clusters:
        print("INFO: No clusters formed with the current incidents and epsilon.")
        return

    print(f"FORMED {len(clusters)} valid cluster(s). Generating hulls...")

    insert_payload = []

    # ~15 metres in degrees at Hyderabad latitude
    buffer_degrees = 15.0 / 111320.0

    for label, cluster_pts in clusters.items():
        mp = MultiPoint(cluster_pts)
        hull = concave_hull(mp, ratio=0.3)
        buffered_hull = hull.buffer(buffer_degrees)

        if buffered_hull.geom_type in ['Polygon', 'MultiPolygon']:
            # Risk level based on how many incidents formed this cluster
            cluster_size = len(cluster_pts)
            if cluster_size >= 6:
                risk_level = "red"
            else:
                risk_level = "yellow"

            # Pass dict directly — NOT json.dumps — so Supabase stores proper
            # JSONB object instead of a double-encoded JSONB string
            insert_payload.append({
                "risk_level": risk_level,
                "boundary": mapping(buffered_hull),
            })

    if not insert_payload:
        print("INFO: No polygon hulls produced; keeping existing zones.")
        return

    # Insert the new zones first, then delete only the previous ones. A failed
    # insert therefore never leaves the map with zero zones, and a failed delete
    # can't pile duplicates on top of a fresh set.
    old_ids = [
        row["id"]
        for row in (supabase.table("dynamic_zones").select("id").execute().data or [])
    ]

    print(f"Inserting {len(insert_payload)} new dynamic zone(s) into database...")
    try:
        supabase.table("dynamic_zones").insert(insert_payload).execute()
    except Exception as e:
        print(f"ERROR inserting new zones (previous zones left intact): {e}")
        return

    if old_ids:
        print(f"Deleting {len(old_ids)} prior generated risk zone(s)...")
        try:
            supabase.table("dynamic_zones").delete().in_("id", old_ids).execute()
        except Exception as e:
            print(f"ERROR deleting old zones: {e}")
            return

    print("SUCCESS! Dynamic Risk Zones updated.")


if __name__ == "__main__":
    generate_dynamic_zones()
