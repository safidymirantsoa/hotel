const axios = require('axios');

class LocationService {
    // Géocodage inverse pour obtenir l'adresse à partir des coordonnées
    static async reverseGeocode(latitude, longitude) {
        try {
            const response = await axios.get(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=fr`
            );
            
            const data = response.data;
            
            return {
                ville: data.address?.city || 
                       data.address?.town || 
                       data.address?.village || 
                       data.address?.hamlet || 
                       data.address?.municipality || 
                       'Ville inconnue',
                region: data.address?.state || 
                        data.address?.province || 
                        data.address?.region || 
                        data.address?.county || 
                        'Région inconnue',
                pays: data.address?.country || 'Madagascar',
                adresse_complete: data.display_name || 'Adresse inconnue'
            };
        } catch (error) {
            console.error('Erreur géocodage inverse:', error);
            return {
                ville: 'Ville inconnue',
                region: 'Région inconnue', 
                pays: 'Madagascar',
                adresse_complete: 'Adresse inconnue'
            };
        }
    }

    // Extraire les coordonnées depuis un objet PostGIS POINT
    static extractCoordinatesFromPostGIS(locationPoint) {
        console.log('=== DEBUG extractCoordinatesFromPostGIS ===');
        console.log('Input locationPoint:', locationPoint);
        console.log('Type:', typeof locationPoint);
        
        if (!locationPoint) {
            console.log('locationPoint is null/undefined');
            return null;
        }
        
        try {
            // Cas 1: Objet GeoJSON (format standard PostGIS en JSON)
            if (locationPoint && typeof locationPoint === 'object' && locationPoint.coordinates) {
                console.log('Format GeoJSON détecté');
                const coords = {
                    longitude: parseFloat(locationPoint.coordinates[0]),
                    latitude: parseFloat(locationPoint.coordinates[1])
                };
                console.log('Coordonnées extraites (GeoJSON):', coords);
                return coords;
            }
            
            // Cas 2: String format "POINT(longitude latitude)"
            if (typeof locationPoint === 'string') {
                console.log('Format string détecté');
                
                // Pattern pour POINT(lon lat)
                const pointMatch = locationPoint.match(/POINT\s*\(\s*([-+]?[0-9]*\.?[0-9]+)\s+([-+]?[0-9]*\.?[0-9]+)\s*\)/i);
                if (pointMatch) {
                    const coords = {
                        longitude: parseFloat(pointMatch[1]),
                        latitude: parseFloat(pointMatch[2])
                    };
                    console.log('Coordonnées extraites (POINT):', coords);
                    return coords;
                }
                
                // Pattern pour coordonnées séparées par virgule "lat,lon" ou "lon,lat"
                const commaMatch = locationPoint.match(/([-+]?[0-9]*\.?[0-9]+)\s*,\s*([-+]?[0-9]*\.?[0-9]+)/);
                if (commaMatch) {
                    const coord1 = parseFloat(commaMatch[1]);
                    const coord2 = parseFloat(commaMatch[2]);
                    
                    // Déterminer si c'est lat,lon ou lon,lat (Madagascar: lat ~ -25 à -12, lon ~ 43 à 51)
                    let coords;
                    if (coord1 >= -25 && coord1 <= -12 && coord2 >= 43 && coord2 <= 51) {
                        // coord1 semble être latitude, coord2 longitude
                        coords = { latitude: coord1, longitude: coord2 };
                    } else if (coord2 >= -25 && coord2 <= -12 && coord1 >= 43 && coord1 <= 51) {
                        // coord1 semble être longitude, coord2 latitude  
                        coords = { longitude: coord1, latitude: coord2 };
                    } else {
                        // Format par défaut: assumons lon,lat
                        coords = { longitude: coord1, latitude: coord2 };
                    }
                    
                    console.log('Coordonnées extraites (virgule):', coords);
                    return coords;
                }
                
                console.log('Aucun pattern de coordonnées trouvé dans la string');
            }
            
            // Cas 3: Objet avec propriétés lat/lon directes
            if (locationPoint && typeof locationPoint === 'object') {
                const lat = locationPoint.lat || locationPoint.latitude || locationPoint.y;
                const lon = locationPoint.lon || locationPoint.longitude || locationPoint.x;
                
                if (lat !== undefined && lon !== undefined) {
                    const coords = {
                        longitude: parseFloat(lon),
                        latitude: parseFloat(lat)
                    };
                    console.log('Coordonnées extraites (propriétés directes):', coords);
                    return coords;
                }
            }
            
        } catch (error) {
            console.error('Erreur extraction coordonnées:', error);
        }
        
        console.log('Aucune coordonnée extraite');
        return null;
    }
}

module.exports = LocationService;