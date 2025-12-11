"use client";

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Ensure CSS is imported

type Center = { lat: number; lng: number; zoom?: number };
type TimelineItem = { title: string; org: string; logo: string; coords?: Center };

// Define colors to match your Tailwind classes
const COLORS: Record<number, string> = {
    1: '#60a5fa', // blue-400
    2: '#c084fc', // purple-400
    3: '#4ade80', // green-400
};

export default function MapClient({
    center,
    timelineData,
    onMarkerClick,
    onMarkerHover,
    activeMarkerId, // 👈 New Prop
}: {
    center: Center;
    timelineData: Record<number, TimelineItem>;
    onMarkerClick: (id: number) => void;
    onMarkerHover: (id: number | null) => void;
    activeMarkerId: number | null; // 👈 New Prop Type
}) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const [isClient, setIsClient] = useState(false);

    // Changed ref to Record to easily access specific markers by ID
    const markersRef = useRef<Record<number, L.CircleMarker>>({});

    // Ensure we're on the client side
    useEffect(() => {
        setIsClient(true);
    }, []);

    // 1. Initialize map
    useEffect(() => {
        if (!isClient || !containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
            center: [center.lat, center.lng],
            zoom: center.zoom || 5,
            zoomControl: false,
            attributionControl: true,
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png', {
            attribution: '&copy; <a href="https://carto.com/">CARTO</a> &mdash; Dark',
            maxZoom: 19,
        }).addTo(map);

        mapRef.current = map;

        // Ensure Leaflet measures the container after it's visible (modal opens)
        // small timeout helps when the map is mounted into a portal/modal
        setTimeout(() => map.invalidateSize(), 200);
        map.whenReady(() => map.invalidateSize());

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, [isClient]);

    // 2. Create Markers (Runs only when data changes)
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        // Cleanup existing markers
        Object.values(markersRef.current).forEach((m) => m.remove());
        markersRef.current = {};

        Object.entries(timelineData).forEach(([key, item]) => {
            const id = Number(key);
            if (!item.coords) return;

            const marker = L.circleMarker([item.coords.lat, item.coords.lng], {
                radius: 6,
                color: '#fff',
                fillColor: '#fff',
                fillOpacity: 1,
                weight: 0,
            });

            marker.on('click', () => onMarkerClick(id));
            marker.on('mouseover', () => {
                console.log('Marker hover:', id); // Debug log
                onMarkerHover(id);
            });
            marker.on('mouseout', () => {
                console.log('Marker mouseout'); // Debug log
                onMarkerHover(3); // Return to default marker (3) instead of null
            });

            marker.addTo(map);

            // Store reference by ID
            markersRef.current[id] = marker;
        });
    }, [timelineData, onMarkerClick, onMarkerHover]);

    // 3. Handle Hover/Highlight Effect
    useEffect(() => {
        // Iterate through all stored markers
        Object.entries(markersRef.current).forEach(([key, marker]) => {
            const id = Number(key);
            const isActive = id === activeMarkerId;

            if (isActive) {
                // Active Style
                const activeColor = COLORS[id] || '#ffffff';
                marker.setStyle({
                    color: activeColor,
                    fillColor: activeColor,
                    radius: 10, // Make it bigger
                    fillOpacity: 1
                });
                marker.bringToFront(); // Ensure highlighted dot is on top
            } else {
                // Reset to Default Style
                marker.setStyle({
                    color: '#fff',
                    fillColor: '#fff',
                    radius: 6,
                    fillOpacity: 0.5 // Dim non-active ones slightly
                });
            }
        });
    }, [activeMarkerId]);

    // 4. Handle Center Panning
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;
        // Ensure the map knows its container size before setting view
        try {
            map.invalidateSize();
        } catch (e) {
            // ignore
        }
        map.setView([center.lat, center.lng], center.zoom || map.getZoom(), { animate: true, duration: 1.5 });
    }, [center]);

    if (!isClient) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-[#0f0f10]">
                <div className="text-white/40 text-sm">Loading map...</div>
            </div>
        );
    }

    return <div ref={containerRef} className="w-full h-full" />;
}