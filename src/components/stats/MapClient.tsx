"use client";

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Center = { lat: number; lng: number; zoom?: number };
type TimelineItem = { title: string; org: string; logo: string; coords?: Center };

const COLORS: Record<number, string> = {
    1: '#60a5fa',
    2: '#c084fc',
    3: '#4ade80',
    4: '#22d3ee',
};

export default function MapClient({
    center,
    timelineData,
    onMarkerClick,
    onMarkerHover,
    activeMarkerId,
}: {
    center: Center;
    timelineData: Record<number, TimelineItem>;
    onMarkerClick: (id: number) => void;
    onMarkerHover: (id: number | null) => void;
    activeMarkerId: number | null;
}) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const [isClient, setIsClient] = useState(false);

    const markersRef = useRef<Record<number, L.CircleMarker>>({});

    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        if (!isClient || !containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
            center: [center.lat, center.lng],
            zoom: center.zoom || 5,
            zoomControl: false,
            attributionControl: true,
        });

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.webp', {
            attribution: '&copy; <a href="https://carto.com/">CARTO</a> &mdash; Dark',
            maxZoom: 19,
        }).addTo(map);

        mapRef.current = map;

        const retryInvalidate = (attempts: number[] = [0, 100, 300, 600]) => {
            attempts.forEach(ms => setTimeout(() => {
                try { map.invalidateSize(); } catch (e) { }
            }, ms));
        };

        retryInvalidate();
        map.whenReady(() => retryInvalidate());

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, [isClient]);

    useEffect(() => {
        const map = mapRef.current;
        if (!map || !isClient) return;

        console.log('Creating markers, timelineData:', Object.keys(timelineData));

        Object.values(markersRef.current).forEach((m) => m.remove());
        markersRef.current = {};

        Object.entries(timelineData).forEach(([key, item]) => {
            const id = Number(key);
            if (!item.coords) {
                console.log(`Skipping marker ${id}, no coords`);
                return;
            }

            console.log(`Creating marker ${id} at`, item.coords);

            const marker = L.circleMarker([item.coords.lat, item.coords.lng], {
                radius: 6,
                color: '#fff',
                fillColor: '#fff',
                fillOpacity: 1,
                weight: 0,
            });

            marker.on('click', () => onMarkerClick(id));
            marker.on('mouseover', () => {
                console.log('Marker hover:', id);
                onMarkerHover(id);
            });
            marker.on('mouseout', () => {
                console.log('Marker mouseout');
                onMarkerHover(null);
            });

            marker.addTo(map);

            markersRef.current[id] = marker;
            console.log(`Marker ${id} added to map`);
        });

        console.log('Total markers created:', Object.keys(markersRef.current).length);
    }, [timelineData, onMarkerClick, onMarkerHover, isClient]);

    useEffect(() => {
        Object.entries(markersRef.current).forEach(([key, marker]) => {
            const id = Number(key);
            const isActive = id === activeMarkerId;

            if (isActive) {
                const activeColor = COLORS[id] || '#ffffff';
                marker.setStyle({
                    color: activeColor,
                    fillColor: activeColor,
                    radius: 10,
                    fillOpacity: 1
                });
                marker.bringToFront();
            } else {
                marker.setStyle({
                    color: '#fff',
                    fillColor: '#fff',
                    radius: 6,
                    fillOpacity: 1
                });
            }
        });
    }, [activeMarkerId]);

    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;
        try { map.invalidateSize(); } catch (e) { }
        map.setView([center.lat, center.lng], center.zoom || map.getZoom(), { animate: true, duration: 1.5 });
        setTimeout(() => { try { map.invalidateSize(); } catch (e) { } }, 200);
        setTimeout(() => { try { map.invalidateSize(); } catch (e) { } }, 600);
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