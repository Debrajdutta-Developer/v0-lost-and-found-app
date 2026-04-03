'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapComponentProps {
  items: any[]
  userLocation: [number, number] | null
}

// Fix leaflet marker icons
const defaultIcon = L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const lostIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const foundIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

export default function MapComponent({ items, userLocation }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapContainer.current) return

    // Initialize map
    if (!map.current) {
      map.current = L.map(mapContainer.current).setView(
        userLocation || [40.7128, -74.006],
        11,
      )

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map.current)
    }

    // Add user location marker
    if (userLocation) {
      L.marker(userLocation, {
        icon: defaultIcon,
      })
        .addTo(map.current)
        .bindPopup('Your Location')
    }

    // Clear existing markers
    markers.current.forEach((marker) => {
      map.current?.removeLayer(marker)
    })
    markers.current = []

    // Add item markers
    items.forEach((item) => {
      const marker = L.marker([item.latitude, item.longitude], {
        icon: item.type === 'lost' ? lostIcon : foundIcon,
      })
        .addTo(map.current!)
        .bindPopup(
          `<div class="p-2">
          <h3 class="font-semibold">${item.title}</h3>
          <p class="text-sm text-gray-600">${item.type === 'lost' ? '🔍 Lost' : '✓ Found'}</p>
          <p class="text-sm text-gray-600">${item.address}</p>
          <p class="text-xs text-gray-500 mt-1">By ${item.user_name}</p>
        </div>`,
        )

      markers.current.push(marker)
    })
  }, [userLocation, items])

  return <div ref={mapContainer} className="w-full h-full" />
}
