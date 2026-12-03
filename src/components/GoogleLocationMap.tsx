import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface GoogleLocationMapProps {
  companyName: string;
  addressLine: string;
  latitude?: number;
  longitude?: number;
  zoom?: number;
  directionsUrl?: string;
  embedUrl?: string;
  useCustomEmbed?: boolean;
  heightClass?: string;
}

const OfficeMarkerWithInfo: React.FC<{
  companyName: string;
  addressLine: string;
  position: { lat: number; lng: number };
}> = ({ companyName, addressLine, position }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        onClick={() => setOpen((v) => !v)}
        title={companyName}
      >
        <Pin background="#0B4654" borderColor="#FF6D45" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setOpen(false)}
        >
          <div className="p-1 text-[#0C2318]">
            <p className="font-bold text-sm text-[#0B4654]">{companyName}</p>
            <p className="text-xs text-[#4D6459] mt-1">{addressLine}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const GoogleLocationMap: React.FC<GoogleLocationMapProps> = ({
  companyName,
  addressLine,
  latitude = 21.1865,
  longitude = 81.334,
  zoom = 14,
  directionsUrl,
  embedUrl,
  useCustomEmbed = false,
  heightClass = 'h-[320px]',
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const center = { lat: Number(latitude) || 21.1865, lng: Number(longitude) || 81.334 };

  const safeDirectionsHref =
    directionsUrl && /^https:\/\/(www\.)?google\.com\/maps/i.test(directionsUrl)
      ? directionsUrl
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          addressLine || 'Risali, Chhattisgarh, India'
        )}`;

  const hasValidEmbed =
    useCustomEmbed &&
    embedUrl &&
    /^https:\/\/(www\.)?google\.com\/maps\/embed/i.test(embedUrl.trim());

  return (
    <div className="space-y-2.5">
      {hasValidEmbed ? (
        <div className={`w-full ${heightClass} rounded-[20px] overflow-hidden border border-white/15 bg-[#15505E]`}>
          <iframe
            title={`${companyName} Google Map`}
            src={embedUrl?.trim()}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : !apiKey ? (
        <div className={`w-full ${heightClass} rounded-[20px] bg-[#15505E] border border-white/15 flex flex-col items-center justify-center p-6 text-center`}>
          <MapPin className="w-8 h-8 text-[#FF6D45] mb-2" />
          <p className="font-semibold text-white">{companyName}</p>
          <p className="text-sm text-[#A8BFC4] mt-1">{addressLine}</p>
        </div>
      ) : (
        <div className={`w-full ${heightClass} rounded-[20px] overflow-hidden border border-white/15`}>
          <APIProvider
            apiKey={apiKey}
            libraries={['marker']}
            language="en"
            region="IN"
          >
            <GoogleMap
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={center}
              center={center}
              defaultZoom={zoom}
              gestureHandling="cooperative"
              className="w-full h-full"
            >
              <OfficeMarkerWithInfo
                companyName={companyName}
                addressLine={addressLine}
                position={center}
              />
            </GoogleMap>
          </APIProvider>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[#A8BFC4]">
        <span className="truncate">{addressLine}</span>
        <a
          href={safeDirectionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#FF6D45] hover:underline whitespace-nowrap shrink-0 ml-3"
        >
          <span>Directions</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
