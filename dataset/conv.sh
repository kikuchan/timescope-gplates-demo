#!/bin/sh
SRCDIR=./downloaded/
DESTDIR=../public/images/
for f in "${SRCDIR}"/*.jpg; do
	gdal_translate -of GTiff -a_srs EPSG:4326 -a_ullr -180 90 180 -90 "${f}" /vsistdout/ | gdalwarp --config GDAL_PAM_ENABLED NO -t_srs EPSG:3857 /vsistdin/ "${DESTDIR}"/$(basename "$f")
done
