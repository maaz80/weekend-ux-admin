import { useEffect, useMemo, useRef, useState } from "react";
import { HiOutlineLocationMarker, HiOutlineSearch, HiOutlinePlus, HiOutlineMinus } from "react-icons/hi";
import { MdMyLocation } from "react-icons/md";

const TILE_SIZE = 256;
const DEFAULT_CENTER = { lat: 28.6279, lng: 77.1419 }; // Naraina Vihar, New Delhi

function clampLat(lat) {
     return Math.max(-85.0511, Math.min(85.0511, lat));
}

function normalizeLng(lng) {
     let res = lng;
     while (res > 180) res -= 360;
     while (res < -180) res += 360;
     return res;
}

function latLngToWorldPx(lat, lng, zoom) {
     const scale = TILE_SIZE * Math.pow(2, zoom);
     const clamped = clampLat(lat);
     const sinLat = Math.sin((clamped * Math.PI) / 180);
     const x = ((lng + 180) / 360) * scale;
     const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
     return { x, y };
}

function worldPxToLatLng(px, py, zoom) {
     const scale = TILE_SIZE * Math.pow(2, zoom);
     const lng = normalizeLng((px / scale) * 360 - 180);
     const n = Math.PI - (2 * Math.PI * py) / scale;
     const lat = clampLat((180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))));
     return {
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
     };
}

export default function AdminMapPicker({ latitude, longitude, address = "", onSelectLocation }) {
     const hasValidCoords = Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude)) && latitude !== "" && longitude !== "";
     const pinCoords = useMemo(
          () => (hasValidCoords ? { lat: Number(latitude), lng: Number(longitude) } : null),
          [hasValidCoords, latitude, longitude]
     );

     const [zoom, setZoom] = useState(15);
     const [panState, setPanState] = useState(null); // { forKey, lat, lng }
     const [viewportSize, setViewportSize] = useState({ width: 720, height: 320 });
     const [searchQuery, setSearchQuery] = useState("");
     const [searching, setSearching] = useState(false);
     const [searchError, setSearchError] = useState("");
     const [searchResults, setSearchResults] = useState([]);

     const containerRef = useRef(null);
     const dragRef = useRef(null);

     const pinKey = pinCoords ? `${pinCoords.lat},${pinCoords.lng}` : "";
     const viewCenter = useMemo(
          () => (panState && panState.forKey === pinKey
               ? { lat: panState.lat, lng: panState.lng }
               : (pinCoords || DEFAULT_CENTER)),
          [panState, pinKey, pinCoords]
     );

     useEffect(() => {
          const el = containerRef.current;
          if (!el) return;
          const updateSize = () => {
               const rect = el.getBoundingClientRect();
               if (rect.width > 0 && rect.height > 0) {
                    setViewportSize({ width: rect.width, height: rect.height });
               }
          };
          updateSize();
          const observer = new ResizeObserver(updateSize);
          observer.observe(el);
          return () => observer.disconnect();
     }, []);

     const centerWorld = useMemo(
          () => latLngToWorldPx(viewCenter.lat, viewCenter.lng, zoom),
          [viewCenter, zoom]
     );

     const tiles = useMemo(() => {
          const maxTile = Math.pow(2, zoom);
          const halfW = viewportSize.width / 2;
          const halfH = viewportSize.height / 2;
          const startTileX = Math.floor((centerWorld.x - halfW) / TILE_SIZE);
          const endTileX = Math.floor((centerWorld.x + halfW) / TILE_SIZE);
          const startTileY = Math.max(0, Math.floor((centerWorld.y - halfH) / TILE_SIZE));
          const endTileY = Math.min(maxTile - 1, Math.floor((centerWorld.y + halfH) / TILE_SIZE));

          const list = [];
          for (let ty = startTileY; ty <= endTileY; ty++) {
               for (let tx = startTileX; tx <= endTileX; tx++) {
                    const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
                    list.push({
                         key: `${zoom}-${tx}-${ty}`,
                         src: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
                         left: tx * TILE_SIZE - (centerWorld.x - halfW),
                         top: ty * TILE_SIZE - (centerWorld.y - halfH),
                    });
               }
          }
          return list;
     }, [centerWorld, viewportSize, zoom]);

     const pinPosition = useMemo(() => {
          if (!pinCoords) return null;
          const pinWorld = latLngToWorldPx(pinCoords.lat, pinCoords.lng, zoom);
          return {
               left: pinWorld.x - (centerWorld.x - viewportSize.width / 2),
               top: pinWorld.y - (centerWorld.y - viewportSize.height / 2),
          };
     }, [pinCoords, centerWorld, viewportSize, zoom]);

     const handlePointerDown = (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          dragRef.current = {
               startX: e.clientX,
               startY: e.clientY,
               startWorldX: centerWorld.x,
               startWorldY: centerWorld.y,
               moved: false,
          };
     };

     const handlePointerMove = (e) => {
          const drag = dragRef.current;
          if (!drag) return;
          const dx = e.clientX - drag.startX;
          const dy = e.clientY - drag.startY;
          if (Math.hypot(dx, dy) > 4) {
               drag.moved = true;
          }
          if (drag.moved) {
               const nextCenter = worldPxToLatLng(drag.startWorldX - dx, drag.startWorldY - dy, zoom);
               setPanState({ forKey: pinKey, ...nextCenter });
          }
     };

     const handlePointerUp = (e) => {
          const drag = dragRef.current;
          dragRef.current = null;
          if (!drag || drag.moved) return;

          const rect = containerRef.current?.getBoundingClientRect();
          if (!rect) return;
          const clickOffsetX = e.clientX - rect.left;
          const clickOffsetY = e.clientY - rect.top;
          const worldX = centerWorld.x - viewportSize.width / 2 + clickOffsetX;
          const worldY = centerWorld.y - viewportSize.height / 2 + clickOffsetY;
          const clickedCoords = worldPxToLatLng(worldX, worldY, zoom);
          onSelectLocation?.(clickedCoords.lat, clickedCoords.lng);
     };

     const runSearch = async (queryText) => {
          const cleaned = (queryText || "").replace(/\s+/g, " ").trim();
          if (!cleaned) return;
          setSearching(true);
          setSearchError("");
          try {
               const res = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(cleaned)}`
               );
               if (!res.ok) throw new Error("Search failed");
               const data = await res.json();
               if (Array.isArray(data) && data.length > 0) {
                    setSearchResults(data);
                    const first = data[0];
                    const lat = Number(Number(first.lat).toFixed(6));
                    const lng = Number(Number(first.lon).toFixed(6));
                    setPanState(null);
                    onSelectLocation?.(lat, lng);
               } else {
                    setSearchResults([]);
                    setSearchError("Location not found. Try city or area name, or click directly on map.");
               }
          } catch {
               setSearchError("Unable to search location right now. You can still click on the map to pin.");
          } finally {
               setSearching(false);
          }
     };

     return (
          <div className="space-y-3">
               {/* Search & Address Sync Toolbar */}
               <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                         <HiOutlineSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                         <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              onKeyDown={(e) => {
                                   if (e.key === "Enter") {
                                        e.preventDefault();
                                        runSearch(searchQuery);
                                   }
                              }}
                              placeholder="Search place or area on map (e.g. Naraina Vihar, New Delhi)..."
                              className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                         />
                    </div>
                    <button
                         type="button"
                         disabled={searching}
                         onClick={() => runSearch(searchQuery)}
                         className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-60 shrink-0"
                    >
                         {searching ? "Finding..." : "Find on Map"}
                    </button>
                    {address?.trim() && (
                         <button
                              type="button"
                              disabled={searching}
                              onClick={() => {
                                   const compactAddr = address.replace(/\s+/g, " ").trim();
                                   setSearchQuery(compactAddr);
                                   runSearch(compactAddr);
                              }}
                              className="px-3.5 py-2.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-60 shrink-0"
                         >
                              Pin Card Address
                         </button>
                    )}
               </div>

               {searchError && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                         {searchError}
                    </p>
               )}

               {searchResults.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                         {searchResults.map((item) => (
                              <button
                                   key={item.place_id}
                                   type="button"
                                   onClick={() => {
                                        const lat = Number(Number(item.lat).toFixed(6));
                                        const lng = Number(Number(item.lon).toFixed(6));
                                        setPanState(null);
                                        onSelectLocation?.(lat, lng);
                                   }}
                                   className="text-[11px] px-2.5 py-1 rounded-full bg-gray-100 hover:bg-orange-100 text-gray-700 hover:text-orange-800 border border-gray-200 transition cursor-pointer truncate max-w-xs"
                                   title={item.display_name}
                              >
                                   {item.display_name}
                              </button>
                         ))}
                    </div>
               )}

               {/* Interactive Map Canvas */}
               <div
                    ref={containerRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={() => { dragRef.current = null; }}
                    className="relative w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-gray-200 bg-slate-100 select-none touch-none cursor-crosshair shadow-inner"
               >
                    {tiles.map((tile) => (
                         <img
                              key={tile.key}
                              src={tile.src}
                              alt=""
                              draggable={false}
                              style={{
                                   position: "absolute",
                                   width: TILE_SIZE,
                                   height: TILE_SIZE,
                                   left: tile.left,
                                   top: tile.top,
                              }}
                              className="pointer-events-none max-w-none"
                         />
                    ))}

                    {/* Marker Pin */}
                    {pinPosition && (
                         <div
                              style={{ left: pinPosition.left, top: pinPosition.top }}
                              className="absolute -translate-x-1/2 -translate-y-full pointer-events-none z-10 drop-shadow-md"
                         >
                              <div className="flex flex-col items-center">
                                   <div className="w-8 h-8 rounded-full bg-[#1C1C1C] border-2 border-[#F7D10A] text-[#F7D10A] flex items-center justify-center shadow-lg">
                                        <HiOutlineLocationMarker className="w-5 h-5" />
                                   </div>
                                   <span className="w-2 h-2 bg-[#1C1C1C] rotate-45 -mt-1 border-r border-b border-[#F7D10A]" />
                              </div>
                         </div>
                    )}

                    {/* Map Controls */}
                    <div
                         onPointerDown={(e) => e.stopPropagation()}
                         className="absolute top-3 right-3 z-20 flex flex-col gap-1.5"
                    >
                         <button
                              type="button"
                              onClick={() => setZoom((z) => Math.min(18, z + 1))}
                              title="Zoom in"
                              className="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-slate-800 shadow border border-gray-200 flex items-center justify-center cursor-pointer"
                         >
                              <HiOutlinePlus className="w-4 h-4" />
                         </button>
                         <button
                              type="button"
                              onClick={() => setZoom((z) => Math.max(4, z - 1))}
                              title="Zoom out"
                              className="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-slate-800 shadow border border-gray-200 flex items-center justify-center cursor-pointer"
                         >
                              <HiOutlineMinus className="w-4 h-4" />
                         </button>
                         {pinCoords && (
                              <button
                                   type="button"
                                   onClick={() => setPanState(null)}
                                   title="Center on Pin"
                                   className="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-orange-600 shadow border border-gray-200 flex items-center justify-center cursor-pointer"
                              >
                                   <MdMyLocation className="w-4 h-4" />
                              </button>
                         )}
                    </div>

                    {/* Bottom Hint + OSM Attribution */}
                    <div className="absolute bottom-2 left-2 right-2 z-20 flex items-center justify-between gap-2 pointer-events-none">
                         <span className="px-2.5 py-1 rounded-md bg-white/90 text-[11px] font-medium text-slate-700 shadow-xs">
                              Click anywhere on map to place/move marker · Drag to pan
                         </span>
                         <span className="px-2 py-0.5 rounded bg-white/85 text-[10px] text-slate-500">
                              © OpenStreetMap
                         </span>
                    </div>
               </div>
          </div>
     );
}
