
export interface Specification {
  label: string
  value: string
}

export interface GalleryImage {
  name: string
  imageUrl: string
}

// One tab of a tabbed gallery; an empty gallery shows a "coming soon" note.
export interface GalleryTab {
  label: string
  gallery: GalleryImage[]
}

// A details card shows either a product image with its specification table, a gallery, or a
// gallery split into tabs (the first tab opens by default).
export interface InstrumentInfo {
  title: string
  imageUrl?: string
  specificationsHeading?: string
  specifications?: Specification[]
  gallery?: GalleryImage[]
  tabs?: GalleryTab[]
  // Shown as "Download Datasheet" / "Enquire Now" buttons on the details card when set.
  datasheetUrl?: string
  enquiryUrl?: string
}

// Every image in a folder, named after its file: "TEMP_CONTROLLER_2243A_1oti3wti.webp"
// becomes "TEMP CONTROLLER 2243A 1oti3wti". Adding or removing a file updates the gallery.
// (import.meta.glob needs literal patterns, so each folder is globbed at its call site.)
function toGallery(images: Record<string, string>): GalleryImage[] {
  return Object.entries(images)
    .map(([path, imageUrl]) => ({
      name: path.split('/').pop()!.replace(/\.webp$/, '').replaceAll('_', ' '),
      imageUrl,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
}

// Puts a gallery in a fixed order, by image name ("AVR 2251E", not the file name). Images missing
// from `order` keep their sorted order after the listed ones, so a newly added file still shows.
function inOrder(gallery: GalleryImage[], order: string[]): GalleryImage[] {
  const rank = (item: GalleryImage) => {
    const i = order.indexOf(item.name)
    return i === -1 ? order.length : i
  }
  return [...gallery].sort((a, b) => rank(a) - rank(b))
}

// Changes the caption shown under some images, keyed by the name made from the file name
// ("MARSHALLING BOX 1"). Apply after inOrder, which matches the file-based names.
function renamed(gallery: GalleryImage[], names: Record<string, string>): GalleryImage[] {
  return gallery.map((item) => ({ ...item, name: names[item.name] ?? item.name }))
}

// FCC panel's dial thermometers (WTI F71/F72): gallery from CCC1/Mechanical_Instrument.
export const FCC_MECHANICAL_INSTRUMENT_GALLERY: InstrumentInfo = {
  title: 'Mechanical Temperature Indicator',
  gallery: toGallery(
    import.meta.glob<string>('./assets/fcc/CCC1/Mechanical_Instrument/*.webp', {
      eager: true,
      import: 'default',
    }),
  ),
}

// FCC panel's electronic temperature controllers (WTI F73/OTI F74), in two tabs:
// - Oil Immersed: the images in CCC1/Electronic_Instrument/Oil_Immersed.
// - Dry Type: the images in CCC1/Electronic_Instrument/Dry_Type (empty for now; drop .webp files
//   into that folder to fill the tab).
export const FCC_ELECTRONIC_INSTRUMENT_GALLERY: InstrumentInfo = {
  title: 'Electronic Temperature Indicator',
  tabs: [
    {
      label: 'Oil Immersed',
      gallery: toGallery(
        import.meta.glob<string>('./assets/fcc/CCC1/Electronic_Instrument/Oil_Immersed/*.webp', {
          eager: true,
          import: 'default',
        }),
      ),
    },
    {
      label: 'Dry Type',
      gallery: toGallery(
        import.meta.glob<string>('./assets/fcc/CCC1/Electronic_Instrument/Dry_Type/*.webp', {
          eager: true,
          import: 'default',
        }),
      ),
    },
  ],
}

// RTCC panel's remote temperature indicators (RTI A1–A4 on both panels), in two tabs:
// - Oil Immersed: the images in RemoteIndicator/Oil_Immersed.
// - Dry Type: the images in RemoteIndicator/Dry_Type, in the listed order.
export const RTCC_REMOTE_INDICATOR_GALLERY: InstrumentInfo = {
  title: 'Digital Temperature Indicator',
  tabs: [
    {
      label: 'Oil Immersed',
      gallery: toGallery(
        import.meta.glob<string>('./assets/rtcc/RemoteIndicator/Oil_Immersed/*.webp', {
          eager: true,
          import: 'default',
        }),
      ),
    },
    {
      label: 'Dry Type',
      gallery: inOrder(
        toGallery(
          import.meta.glob<string>('./assets/rtcc/RemoteIndicator/Dry_Type/*.webp', {
            eager: true,
            import: 'default',
          }),
        ),
        ['REMOTE INDICATOR 2244-T3', '2253 4 Channel', '2287 8 Channel'],
      ),
    },
  ],
}

// RTCC panel's tap position indicators (TPI A5 on both panels): gallery from the Tap folder.
export const RTCC_TAP_GALLERY: InstrumentInfo = {
  title: 'Tap Position Indicator',
  gallery: toGallery(
    import.meta.glob<string>('./assets/rtcc/Tap/*.webp', { eager: true, import: 'default' }),
  ),
}

// FCC panel cabinet itself (pointer on its lower front section): gallery from the CCC3 folder,
// in the listed order, with two captions renamed.
export const FCC_CCC3_GALLERY: InstrumentInfo = {
  title: 'FCC Marshalling Box',
  gallery: renamed(
    inOrder(
      toGallery(
        import.meta.glob<string>('./assets/fcc/CCC3/*.webp', { eager: true, import: 'default' }),
      ),
      ['TRANSFORMER-INTELLIGENCE KIOSK', 'MARSHALLING BOX 1', 'MARSHALLING BOX', 'FCC CCC'],
    ),
    { 'MARSHALLING BOX 1': 'MARSHALLING BOX', 'FCC CCC': 'FCC/CCC' },
  ),
}

// FCC panel's hot oil bath (on its stand in front of the cabinet): gallery from the HotOilBath
// folder. The numeric sort lists HotOilBath-8 before HotOilBath-16.
export const FCC_HOT_OIL_BATH_GALLERY: InstrumentInfo = {
  title: 'Hot Oil Bath',
  gallery: toGallery(
    import.meta.glob<string>('./assets/fcc/HotOilBath/*.webp', { eager: true, import: 'default' }),
  ),
}

// FCC panel's CT source (on its stand in front of the cabinet, left of the hot oil bath):
// gallery from the CTSource folder.
export const FCC_CT_SOURCE_GALLERY: InstrumentInfo = {
  title: 'CT Source',
  gallery: toGallery(
    import.meta.glob<string>('./assets/fcc/CTSource/*.webp', { eager: true, import: 'default' }),
  ),
}

// FCC panel's test equipment (pointer at the bottom of the cabinet front), in two tabs: the CT
// source and hot oil bath galleries above.
export const FCC_TEST_EQUIPMENT_GALLERY: InstrumentInfo = {
  title: 'CT Source & Hot Oil Bath',
  tabs: [
    { label: 'CT Source', gallery: FCC_CT_SOURCE_GALLERY.gallery ?? [] },
    { label: 'Hot Oil Bath', gallery: FCC_HOT_OIL_BATH_GALLERY.gallery ?? [] },
  ],
}

// FCC panel's DIN-rail transmitters (U1–U6): product gallery from the CCC2 folder.
export const FCC_CCC2_GALLERY: InstrumentInfo = {
  title: 'Transmitter',
  gallery: toGallery(
    import.meta.glob<string>('./assets/fcc/CCC2/*.webp', { eager: true, import: 'default' }),
  ),
}

// RTCC panel's black rotary selector switch (S70, one per panel): gallery from the
// SELECTOR_SWITCH folder.
export const RTCC_SELECTOR_SWITCH_GALLERY: InstrumentInfo = {
  title: 'Selector Switch',
  gallery: toGallery(
    import.meta.glob<string>('./assets/rtcc/SELECTOR_SWITCH/*.webp', {
      eager: true,
      import: 'default',
    }),
  ),
}

// RTCC panel cabinet itself (pointer on the lower front, where the two panels meet): gallery from
// the RTCC_PANEL folder.
export const RTCC_PANEL_GALLERY: InstrumentInfo = {
  title: 'RTCC Panel',
  gallery: toGallery(
    import.meta.glob<string>('./assets/rtcc/RTCC_PANEL/*.webp', { eager: true, import: 'default' }),
  ),
}

// RTCC panel's Smart System rack units (DTCC-TMS, one per panel): gallery from the TMS folder,
// in the listed order.
export const RTCC_TMS_GALLERY: InstrumentInfo = {
  title: 'Smart System',
  gallery: inOrder(
    toGallery(
      import.meta.glob<string>('./assets/rtcc/TMS/*.webp', { eager: true, import: 'default' }),
    ),
    ['AVR 2251E', 'AVR 2251ET', 'AVR 2251V', 'TAMS', 'IRTC 2280', 'TMS'],
  ),
}

// Transformer's smart silica-gel breather: gallery from the breather folder.
export const BREATHER_GALLERY: InstrumentInfo = {
  title: 'Smart Breather',
  gallery: toGallery(
    import.meta.glob<string>('./assets/breather/*.webp', { eager: true, import: 'default' }),
  ),
}

// Transformer's Buchholz relay: gallery from the BUCHHOLZ folder.
export const BUCHHOLZ_GALLERY: InstrumentInfo = {
  title: 'Buchholz Relay',
  gallery: toGallery(
    import.meta.glob<string>('./assets/BUCHHOLZ/*.webp', { eager: true, import: 'default' }),
  ),
}

// Transformer's magnetic oil gauge (on the conservator): gallery from the MOG folder, in the
// listed order.
export const MOG_GALLERY: InstrumentInfo = {
  title: 'Magnetic Oil Gauge',
  gallery: inOrder(
    toGallery(
      import.meta.glob<string>('./assets/MOG/*.webp', { eager: true, import: 'default' }),
    ),
    [
      'MOG 3 OIL LEVEL INDICATOR',
      'MOG 4 STD',
      'MOG 6 STD',
      'MOG 6 SS',
      'MOG 6 HYBRID',
      'MOG 6 HIBRID AIRCEL',
      'MOG 10 STD',
      'MOG 10 AIRCEL',
    ],
  ),
}

// Transformer's pressure gauge (on the tank's -X end wall): gallery from the pressuregauge folder.
export const PRESSURE_GAUGE_GALLERY: InstrumentInfo = {
  title: 'Pressure Gauge',
  gallery: toGallery(
    import.meta.glob<string>('./assets/pressuregauge/*.webp', { eager: true, import: 'default' }),
  ),
}

// Transformer's BI-Metallic Thermometer (the PT100 RTD sensor on the tank roof), in two tabs:
// - BiMetal: the images in BiMetal_PT-100/BiMETAL, in the listed order.
// - ROTI-RWTI: the PT100 sensors in BiMetal_PT-100/ROTI-RWTI first, then the spares in its
//   Spares subfolder.
export const PT100_GALLERY: InstrumentInfo = {
  title: 'BI-Metallic Thermometer',
  tabs: [
    {
      label: 'BiMetal',
      gallery: inOrder(
        toGallery(
          import.meta.glob<string>('./assets/BiMetal_PT-100/BiMETAL/*.webp', {
            eager: true,
            import: 'default',
          }),
        ),
        ['1068', '1069 SS', '1071', '1071 SS', '1073', '1074', '1075', '1078', '1079', '1006 STEMTYPE'],
      ),
    },
    {
      label: 'ROTI-RWTI',
      gallery: [
        ...toGallery(
          import.meta.glob<string>('./assets/BiMetal_PT-100/ROTI-RWTI/*.webp', {
            eager: true,
            import: 'default',
          }),
        ),
        ...toGallery(
          import.meta.glob<string>('./assets/BiMetal_PT-100/ROTI-RWTI/Spares/*.webp', {
            eager: true,
            import: 'default',
          }),
        ),
      ],
    },
  ],
}

// Transformer's pressure relief device (on the tank roof): gallery from the PRV folder, in the
// listed order.
export const PRV_GALLERY: InstrumentInfo = {
  title: 'Pressure Relief Valve',
  gallery: inOrder(
    toGallery(
      import.meta.glob<string>('./assets/PRV/*.webp', { eager: true, import: 'default' }),
    ),
    ['PRD 1090', 'PRD 70', 'PRD 150', 'PRD 150 WITH SHROUD'],
  ),
}

// Transformer's QUAD relay (on the tank roof, between the bushings): gallery from the QUAD folder.
export const QUAD_GALLERY: InstrumentInfo = {
  title: 'QUAD Relay',
  gallery: toGallery(
    import.meta.glob<string>('./assets/QUAD/*.webp', { eager: true, import: 'default' }),
  ),
}

// The ids that src/data/hotspots.json uses in each hotspot's "info" field.
export const GALLERIES: Record<string, InstrumentInfo> = {
  BREATHER: BREATHER_GALLERY,
  BUCHHOLZ: BUCHHOLZ_GALLERY,
  PRV: PRV_GALLERY,
  MOG: MOG_GALLERY,
  PRESSURE_GAUGE: PRESSURE_GAUGE_GALLERY,
  PT100: PT100_GALLERY,
  QUAD: QUAD_GALLERY,
  FCC_MECHANICAL: FCC_MECHANICAL_INSTRUMENT_GALLERY,
  FCC_ELECTRONIC: FCC_ELECTRONIC_INSTRUMENT_GALLERY,
  FCC_CCC2: FCC_CCC2_GALLERY,
  FCC_CCC3: FCC_CCC3_GALLERY,
  FCC_TEST_EQUIPMENT: FCC_TEST_EQUIPMENT_GALLERY,
  RTCC_REMOTE_INDICATOR: RTCC_REMOTE_INDICATOR_GALLERY,
  RTCC_TAP: RTCC_TAP_GALLERY,
  RTCC_TMS: RTCC_TMS_GALLERY,
  RTCC_PANEL: RTCC_PANEL_GALLERY,
  RTCC_SELECTOR_SWITCH: RTCC_SELECTOR_SWITCH_GALLERY,
}
