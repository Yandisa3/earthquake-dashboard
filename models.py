from sqlalchemy import String, Float, BigInteger
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Earthquake(Base):
    __tablename__ = "earthquakes"

    id: Mapped[int] = mapped_column(primary_key=True)
    usgs_id: Mapped[str] = mapped_column(String, unique=True, index=True)
    place: Mapped[str] = mapped_column(String)
    magnitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float] = mapped_column(Float)
    latitude: Mapped[float] = mapped_column(Float)
    depth: Mapped[float | None] = mapped_column(Float, nullable=True)
    time: Mapped[int] = mapped_column(BigInteger)
