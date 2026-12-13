import httpx
from sqlalchemy.orm import Session

from models import Earthquake

USGS_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"


def earthquake_to_dict(row: Earthquake) -> dict:
    return {
        "id": row.id,
        "place": row.place,
        "magnitude": row.magnitude,
        "latitude": row.latitude,
        "longitude": row.longitude,
        "depth": row.depth,
        "time": row.time,
    }


async def fetch_and_save(db: Session) -> list[dict]:
    async with httpx.AsyncClient() as client:
        response = await client.get(USGS_URL)
        response.raise_for_status()
        data = response.json()

    new_rows = []
    for feature in data["features"]:
        usgs_id = feature["id"]

        already_saved = db.query(Earthquake).filter_by(usgs_id=usgs_id).first()
        if already_saved:
            continue

        longitude, latitude, depth = feature["geometry"]["coordinates"]
        row = Earthquake(
            usgs_id=usgs_id,
            place=feature["properties"]["place"],
            magnitude=feature["properties"]["mag"],
            longitude=longitude,
            latitude=latitude,
            depth=depth,
            time=feature["properties"]["time"],
        )
        db.add(row)
        new_rows.append(row)

    db.commit()
    return [earthquake_to_dict(row) for row in new_rows]
