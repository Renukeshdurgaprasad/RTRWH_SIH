from flask import Flask, request, jsonify
from flask_cors import CORS
from shapely.geometry import shape

app = Flask(__name__)
CORS(app)  # Allow frontend (React) to call Flask

@app.route("/")
def home():
    return "Flask backend is running!"

@app.route("/save_polygon", methods=["POST"])
def save_polygon():
    data = request.json  # expects GeoJSON polygon
    polygon_geojson = data.get("polygon")

    if not polygon_geojson:
        return jsonify({"error": "No polygon data provided"}), 400

    # Convert GeoJSON to Shapely geometry
    polygon = shape(polygon_geojson)

    # NOTE: Shapely polygon.area in EPSG:4326 gives square degrees, not meters.
    # For production: reproject using pyproj or geopandas to UTM.
    area_deg2 = polygon.area
    area_m2 = area_deg2 * (111000**2)  # Rough conversion to m²
    area_ft2 = area_m2 * 10.7639       # Convert to square feet

    return jsonify({
        "area_m2": area_m2,
        "area_ft2": area_ft2
    })

if __name__ == "__main__":
    app.run(debug=True)
