//Appel
  const protocol = new pmtiles.Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

// Configuration de la carte
var map = new maplibregl.Map({
container: 'map',
style: 'https://basemaps.cartocdn.com/gl/voyager-nolabels-gl-style/style.json', // Fond de carte
 customAttribution : '<a href="https://sites-formations.univ-rennes2.fr/mastersigat/"target="_blank">Master SIGAT</a>',
center: [-1.68, 48.11], // lat/long
zoom: 12, // zoom
pitch: 0, // Inclinaison
bearing: 0, // Rotation
minZoom: 11
});

//  inclinaison auto après zoom 15 
let pitched = false;
map.on('zoomend', () => {
  const z = map.getZoom();
  if (z >= 15 && !pitched) {
    map.easeTo({ pitch: 55, duration: 600 });
    pitched = true;
  } else if (z < 15 && pitched) {
    map.easeTo({ pitch: 0, duration: 600 });
    pitched = false;
  }
});

// effet 3D
map.on('zoomend', () => {
  const z = map.getZoom();

  if (z >= 15) {
    map.setLayoutProperty('batiments', 'visibility', 'visible');
    map.setPaintProperty(
      'batiments',
      'fill-extrusion-height',
      ['coalesce', ['get', 'hauteur'], 8]
    );
  } else {
    map.setPaintProperty('batiments', 'fill-extrusion-height', 0);
  }
});


// Boutons de navigation
var nav = new maplibregl.NavigationControl();
map.addControl(nav, 'top-left');


// Ajout Echelle cartographique
map.addControl(new maplibregl.ScaleControl({
maxWidth: 120,
unit: 'metric'}));


// Bouton de géolocalisation
map.addControl(new maplibregl.GeolocateControl
({positionOptions: {enableHighAccuracy: true},
trackUserLocation: true,
showUserHeading: true}));

// Appel du flux OSM
map.on('load', function () {

  
//Appel PLU  
  map.addSource("PLUsource", {
type: "vector",
url: "pmtiles://https://raw.githubusercontent.com/diarydemba1-boop/PluiRM/main/PLUI.pmtiles"
});
  //Source PLU  
  map.addLayer({
id: "PLU",
type: "fill",
source: "PLUsource",
 "source-layer": "PLUI",
 'layout': {'visibility': 'none'},

paint: {'fill-color': ['match',['get', 'typezone'],
          'U', 'red',
          'N', 'green',
          'A' , 'yellow',
          'Ah' ,'orange',
           '#ccc'],
         'fill-outline-color': 'white',
'fill-opacity': 0.8}
});

 
//Contours
   map.addLayer({
id: "PLUIcontour",
type: "line",
source: "PLUsource",
"source-layer": "PLUI",
 'layout': {'visibility': 'none'},

paint: {"line-color": "yellow", "line-width": {'base': 0.5,'stops': [[13, 0.3], [20, 1]]}}
       });
  
  
  // AJOUT DU CADASTRE ETALAB
map.addSource('Cadastre', {
type: 'vector',
url: 'https://openmaptiles.geo.data.gouv.fr/data/cadastre.json' });
map.addLayer({
'id': 'Cadastre',
'type': 'line',
'source': 'Cadastre',
'source-layer': 'parcelles',
'layout': {'visibility': 'none'},
'paint': {'line-color': '#000000', "line-width" : 1.3},
'minzoom':16, 'maxzoom':19 });
  
  
  // Ajout BDTOPO
map.addSource('BDTOPO', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/BDTOPO/metadata.json',
minzoom: 14,
maxzoom: 19
});
map.addLayer({
'id': 'batiments',
'type': 'fill-extrusion',
'source': 'BDTOPO',
'source-layer': 'batiment',
'layout': {'visibility': 'none'},

 "filter": ['==', 'usage_1', 'Résidentiel'],
'paint': {'fill-extrusion-color': '#A9A9A9',
'fill-extrusion-height':{'type': 'identity','property': 'hauteur'},
'fill-extrusion-opacity': 0.90,
'fill-extrusion-base': 0}
});
  
  
 // Ajout vegetation
map.addLayer({
'id': 'vegetation',
'type': 'fill',
'source': 'BDTOPO',
'source-layer': 'zone_de_vegetation',
   'layout': {'visibility': 'none'},

'paint': {'fill-color': '#32cd32',
'fill-opacity': 0.90}
});
  map.on('zoomend', () => {
  const z = map.getZoom();

  if (z >= 15) {
    map.setLayoutProperty('vegetation', 'visibility', 'visible');
  } else {
    map.setLayoutProperty('vegetation', 'visibility', 'none');
  }
});
map.addLayer({
  id: 'vegetation',
  type: 'fill-extrusion',
  source: 'BDTOPO',
  'source-layer': 'zone_de_vegetation',
  layout: { visibility: 'none' },
  paint: {
    'fill-extrusion-color': '#32cd32',
    'fill-extrusion-height': 2,
    'fill-extrusion-opacity': 0.8
  }
});

    
  // Ajout commune
map.addSource('ADMIN_EXPRESS', {
type: 'vector',
url: 'https://data.geopf.fr/tms/1.0.0/ADMIN_EXPRESS/metadata.json',
minzoom: 1,
maxzoom: 19
});
  
map.addLayer({
'id': 'comm',
'type': 'line',
'source': 'ADMIN_EXPRESS',
'source-layer': 'commune',
'paint': {'line-color': '#000000' , 'line-width' : 1}});
 
  
  // Ajout lignes de metros
map.addSource('lignes', {
type: 'geojson',
data: 'https://raw.githubusercontent.com/diarydemba1-boop/Data/refs/heads/main/Data.geojson'
});
map.addLayer({
'id': 'lignesmetros',
'type': 'line',
'source': 'lignes',
"layout": {'visibility': 'visible'},
  'paint': {'line-width': 4,
         'line-color': ['match',['get', 'ligne'],
          'a', 'red',
          'b', 'green',
           '#ccc']}
});
  
   //on demande sous forme d'url et il repond
  $.getJSON('https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=60',
                     
function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
capacity: element.jrdinfosoliste}};
})
};
map.addLayer({ 'id': 'Parcrelais',
'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'paint': {'circle-color': 'white' , 'circle-radius' : 5, 'circle-stroke-color' : 'black', 'circle-stroke-width' : 2}
});
});
  
  
   //VLS
   $.getJSON('https://data.explore.star.fr/api/explore/v2.1/catalog/datasets/vls-stations-etat-tr/records?limit=60',
  
  function(data) {var geojsonData4 = {
type: 'FeatureCollection',
features: data.results.map(function(element) {
return {type: 'Feature',
geometry: {type: 'Point',
coordinates: [element.coordonnees.lon, element.coordonnees.lat]},
properties: { name: element.nom,
             nbvelos : element.nombreemplacementsdisponibles,
             nbsocles: element.nombreemplacementsactuels, capacity: element.jrdinfosoliste}};
})
};
map.addLayer({ 'id': 'vls',
'type':'circle',
'source': {'type': 'geojson',
'data': geojsonData4},
'paint': {'circle-color': 'blue', 'circle-radius' : 3}
});

});
 
// Interactivité CLICK (sur la couche 'vls')
map.on('click', 'vls', function (e) {
  const feature = e.features && e.features[0];
  if (!feature) return;

  new maplibregl.Popup({ offset: [0, -15] })
    .setLngLat(feature.geometry.coordinates)
    .setHTML(
      '<h2>' + feature.properties.name + '</h2>' +
      '<h3>Vélos dispos : ' + feature.properties.nbvelos + '</h3>' +
      '<p>Socles : ' + feature.properties.nbsocles + '</p>'
    )
    .addTo(map);
});

// Curseur “pointer” sur vls
map.on('mousemove', 'vls', function () {
  map.getCanvas().style.cursor = 'pointer';
});
map.on('mouseleave', 'vls', function () {
  map.getCanvas().style.cursor = '';
});



  
  //fin du Map On
});

//POPUP
var popup = new maplibregl.Popup({
  className: "Mypopup",
  closeButton: false,
  closeOnClick: false
});

map.on('mousemove', e => {
  const f = map.queryRenderedFeatures(e.point, { layers: ['Parcrelais'] });
  map.getCanvas().style.cursor = f.length ? 'pointer' : '';

  if (!f.length) return popup.remove();

  const feature = f[0];

  popup
    .setLngLat(feature.geometry.coordinates)
    .setHTML(`
      <b class="popup-text">
        ${feature.properties.name}<br>
        Places disponibles : ${feature.properties.capacity}
      </b>
    `)
    .addTo(map);
});


//POP2
map.on('click', 'parcs', function (e) {
  const feature = e.features && e.features[0];
  if (!feature) return;

  new maplibregl.Popup({
    offset: 10,
    className: 'MypopupBlue'
  })
    .setLngLat(e.lngLat)
    .setHTML(`
      <div>
        <h3>${feature.properties.nom ?? 'Parc'}</h3>
        <p><strong>Type :</strong> ${feature.properties.type ?? '—'}</p>
        <p><strong>Surface :</strong> ${feature.properties.surface ?? '—'} m²</p>
      </div>
    `)
    .addTo(map);
});

//rfonction switch layer
     switchlayer = function (lname) {
            if (document.getElementById(lname + "CB").checked) {
                map.setLayoutProperty(lname, 'visibility', 'visible');
            } else {
                map.setLayoutProperty(lname, 'visibility', 'none');
           }
        }