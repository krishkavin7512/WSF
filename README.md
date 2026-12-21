<div align="center">

# 🚨 WSF: Women's Safety, Without the Button

### Most safety apps wait for you to press SOS. *This one notices when you can't.*

**A phone app, a server and a control-room dashboard that learn where a city is risky, route you around it, and raise the alarm by themselves.**

<br>

![Flutter](https://img.shields.io/badge/Flutter-Phone_app-02569B?style=for-the-badge&logo=flutter&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Server-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostGIS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-Dashboard-111111?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TFLite](https://img.shields.io/badge/YAMNet-On_the_phone-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)

<br>

<img src="docs/screenshots/danger-zones.png" width="92%" alt="A map of 747 sample incidents grouped into 21 red and 19 yellow danger zones, with a close-up of one area">

*What the zone finder draws from the sample data in this repo. Nobody marked these areas by hand.*

<br>

[What it does](#features) · [How it fits together](#how) · [Danger zones](#zones) · [Safe routes](#routes) · [Getting help](#sos) · [Run it](#run) · [Limits](#limits)

</div>

---

## 📌 At a glance

| Ways to raise the alarm | Off your route for | Time to say "I'm fine" | Sound checked every | Audio sent anywhere |
|:---:|:---:|:---:|:---:|:---:|
| **3**, and two need no touch | **50 m** for **30 s** | **15 s** | **0.9 s** | **none** |

<a id="features"></a>

## ✨ What it does

| | |
|---|---|
| 🗺️ **Finds danger zones** | Groups past incidents into red and yellow areas on the map |
| 🧭 **Picks a safer walk** | Scores up to three walking routes and warns you when none of them is safe |
| 📍 **Notices when you drift** | If you leave your route and stay off it, the phone checks on you |
| 👂 **Listens for trouble** | Screams, breaking glass and gunshots trigger the check too, worked out on the phone |
| 🔘 **Has a hidden button** | Press volume down three times, even in a pocket (Android) |
| 🗣️ **Talks back** | A safety assistant answers questions, and can play a spoken warning to scare someone off |
| 🖥️ **Shows the control room** | A live map of alerts and trips, which keeps estimating your path if your phone loses signal |

<a id="how"></a>

## 🏗️ How it fits together

```mermaid
flowchart LR
    subgraph Phone["📱 Phone (Flutter)"]
        G[Location<br/>drift check]
        A[Microphone<br/>YAMNet]
        V[Volume button<br/>x 3]
    end
    subgraph Server["⚙️ Server (FastAPI)"]
        R[Safe routes]
        Z[Zone finder<br/>DBSCAN]
    end
    DB[(Supabase<br/>PostGIS)]
    D[🖥️ Dashboard<br/>Next.js + Mapbox]
    G & A --> W[15-second warning]
    W -->|no answer| S[SOS]
    V --> S
    S --> DB
    Phone <-->|where to?| R
    DB --> Z --> DB
    DB --> R
    DB -->|live| D
```

| Part | Built with | Job |
|---|---|---|
| **Phone app** | Flutter, `flutter_background_geolocation`, TFLite | Map, trips, listening, SOS |
| **Server** | Python, FastAPI, scikit-learn, Shapely | Zones, route scoring, assistant |
| **Database** | Supabase (Postgres + PostGIS) | Sign-in, trips, incidents, live updates |
| **Dashboard** | Next.js, Mapbox GL | The control-room view |

<a id="zones"></a>

## 🔴 Danger zones

`backend-ai/tasks/zone_generator.py` turns a list of incidents into shapes on a map:

1. **Group.** Incidents within **150 m** of each other join up. It takes at least **3** to make a zone, and lone incidents are left out.
2. **Outline.** A tight outline is drawn around each group and widened by 15 m to cover the street next to it.
3. **Colour.** **6 or more** incidents make a red zone. **3 to 5** make a yellow one.
4. **Swap.** New zones are saved before the old ones are removed, so the map is never empty.

On the sample data that turns **747 incidents into 40 zones**: 21 red and 19 yellow, with 183 incidents that belonged to no group.

> **Why DBSCAN?** Other methods need to be told how many zones to look for. This one works it out, and it ignores one-off incidents instead of forcing them into a zone.

<a id="routes"></a>

## 🧭 Safe routes

Ask for directions and the server gets up to three walking routes from Mapbox, then marks each one down for:

- **crossing** a danger zone,
- passing within about **50 m** of one,
- the area's **past crime** (40% of its score), **time of day** (25%), **street lighting** (20%) and **how busy it is** (15%).

You get the best one, drawn in green, orange or red. If none is good enough, the app says so instead of pretending.

<a id="sos"></a>

## 🆘 Getting help

```mermaid
flowchart TD
    A[Off the route by 50 m<br/>for 30 seconds] --> W
    B[Scream, glass, gunshot<br/>heard on the phone] --> W
    W[Full-screen warning<br/>the phone shakes for 15 seconds]
    W -->|I'm fine| O[Carry on]
    W -->|no answer| S
    C[Volume down x 3<br/>within 2 seconds] -->|straight away| S[SOS with your location]
    S --> D[Control room sees it live]
```

- **Drift** is measured on the phone. The 30-second wait means stopping at a shop doesn't set it off.
- **Sound** is cut into pieces of about one second and checked by YAMNet, a small sound-recognition model. It never leaves the phone.
- **The volume button** skips the countdown completely.

<a id="run"></a>

## 🚀 Run it

You need Flutter 3+, Python 3.12+, Node 20+, a [Supabase](https://supabase.com) project and a [Mapbox](https://mapbox.com) token.

```bash
git clone https://github.com/krishkavin7512/WSF.git
cd WSF
```

**1. Database.** Follow [`supabase/README.md`](supabase/README.md).

**2. Server**

```bash
cd backend-ai
cp .env.example .env          # fill in the Supabase and Mapbox values
pip install -r requirements.txt
python data/seed_all.py       # load the sample incidents
python tasks/zone_generator.py
uvicorn main:app --reload --port 8000
```

`docker-compose up --build` from the main folder also starts the server.

**3. Phone app**

```bash
cd mobile-app
cp .env.example .env
flutter pub get
flutter run
```

**4. Dashboard**

```bash
cd web-dashboard
cp .env.example .env.local
npm install
npm run dev
```

The assistant also needs a [Sarvam AI](https://sarvam.ai) key. Everything else works without it.

<a id="limits"></a>

## 🚧 Limits

- **It's a prototype.** An SOS alerts the dashboard. It isn't connected to the police or any emergency service, so please don't rely on it as your only way to get help.
- **The dashboard has no login yet.** Its database rules are open enough for a demo, not for real people's locations. Lock them down first (see `supabase/`).
- **The sample incidents, lighting and crowd figures are made up.** They were generated around real areas of Hyderabad to test the system, and say nothing about how safe those places are.
- **Listening is set to be sensitive.** It reacts at 15% confidence, so expect some false alarms. The 15-second check is there to catch them.
- **The volume button works on Android only.**
- **The dashboard isn't pictured here** because it needs live Mapbox and Supabase keys to run.

## 🔒 Privacy

Sound is checked on the phone and never uploaded. Location is only saved during a trip. Sign-in is by a code sent to your phone, so there are no passwords to leak.

## 🗂️ Code map

| Path | What's inside |
|---|---|
| `mobile-app/lib/services/` | `geofence_service` (drift), `audio_sentinel_service` (sound), `api_service`, `mapbox_service` |
| `mobile-app/android/…/MainActivity.kt` | Reads the volume button |
| `backend-ai/routes/safenav.py` | Scores the routes |
| `backend-ai/tasks/zone_generator.py` | Makes the danger zones |
| `backend-ai/risk_engine.py` | Crime, light, time and crowd scores |
| `web-dashboard/src/` | The control-room dashboard |

---

<div align="center">

A team project, forked from **[VishaalPillay/WSF](https://github.com/VishaalPillay/WSF)**.

</div>
