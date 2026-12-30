import { createRef, useContext, useMemo, useRef, useState, type RefObject } from 'react'
import { MathUtils, Vector3, type Group, type Mesh, type Object3D } from 'three'
import { Html } from '@react-three/drei'
import { VIEWS, type HotspotData, type View } from '../data/hotspots'
import { HotspotMarker } from './HotspotMarker'
import { ActiveHotspotContext, MarkersLockedContext } from './state'

// How far a "placement": "above" marker's centre sits above its anchor on screen: half the marker
// plus a small gap. In pixels because markers keep their screen size while the model zooms.
const ABOVE_OFFSET_PX = 16

function Hotspot({
  hotspot,
  occluders,
  onActivate,
}: {
  hotspot: HotspotData
  occluders: RefObject<Mesh | null>[]
  onActivate: (hotspot: HotspotData, worldFocus: Vector3) => void
}) {
  const locked = useContext(MarkersLockedContext)
  const activeId = useContext(ActiveHotspotContext)
  const anchorRef = useRef<Group>(null)
  const [occluded, setOccluded] = useState(false)

  const activate = () => {
    const parent = anchorRef.current?.parent
    if (locked || !parent) return
    onActivate(hotspot, parent.localToWorld(new Vector3(...(hotspot.focus ?? hotspot.anchor))))
  }

  return (
    <group ref={anchorRef} position={hotspot.anchor}>
      <Html
        center
        occlude={occluders.length ? (occluders as RefObject<Object3D>[]) : undefined}
        // With onOcclude set, drei leaves hiding the marker to us (HotspotMarker hides it
        // via visibility, so its hover state and name tag survive the round trip).
        onOcclude={setOccluded}
      >
        <div style={hotspot.placement === 'above' ? { transform: `translateY(-${ABOVE_OFFSET_PX}px)` } : undefined}>
          <HotspotMarker
            label={hotspot.label ?? hotspot.tag}
            active={activeId === hotspot.id}
            occluded={occluded}
            // Instruments open on hover; view-switch hotspots only on click.
            onHover={hotspot.opensView ? undefined : activate}
            onPress={activate}
          />
        </div>
      </Html>
    </group>
  )
}

// A view's hotspots and their invisible occluder boxes, all from hotspots.json. Render it inside
// the model's group so anchors share the model's coordinates.
export function HotspotLayer({
  view,
  onActivate,
}: {
  view: View
  onActivate: (hotspot: HotspotData, worldFocus: Vector3) => void
}) {
  const data = VIEWS[view]
  const occluderRefs = useMemo(
    () => Object.fromEntries(Object.keys(data.occluders).map((id) => [id, createRef<Mesh>()])),
    [data],
  )

  return (
    <>
      {Object.entries(data.occluders).map(([id, { position, size, rotationY = 0 }]) => (
        <mesh
          key={id}
          ref={occluderRefs[id]}
          position={position}
          rotation-y={MathUtils.degToRad(rotationY)}
          visible={false}
        >
          <boxGeometry args={size} />
        </mesh>
      ))}
      {data.hotspots.map((hotspot) => (
        <Hotspot
          key={hotspot.id}
          hotspot={hotspot}
          occluders={(hotspot.occluders ?? []).map((id) => occluderRefs[id])}
          onActivate={onActivate}
        />
      ))}
    </>
  )
}
