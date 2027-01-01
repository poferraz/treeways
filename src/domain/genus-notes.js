/**
 * Pure static botanical genus cues — morphological recognition only.
 * Zero live bloom dates, zero harvest guarantees, zero edibility endorsements.
 */
export const GENUS_RECOGNITION_NOTES = Object.freeze({
  PRUNUS: {
    habit: 'Spreading to vase-shaped crown',
    bark: 'Smooth chestnut with horizontal lenticels',
    leaf: 'Finely toothed oval leaves, often bronze-green when young',
    familyCue: 'Flowering cherry & plum family'
  },
  ACER: {
    habit: 'Broad, rounded shade canopy',
    bark: 'Smooth grey when young, furrowing into shallow plates with age',
    leaf: 'Opposite paired, lobed palm-shaped leaves',
    familyCue: 'Maple family'
  },
  MALUS: {
    habit: 'Low, rounded, twiggy orchard silhouette',
    bark: 'Grey-brown, flaking into thin irregular scales',
    leaf: 'Elliptic, softly serrated, arranged alternately',
    familyCue: 'Crabapple & apple family'
  },
  MAGNOLIA: {
    habit: 'Sculptural pyramidal to spreading framework',
    bark: 'Smooth silvery-grey bark with velvety winter buds',
    leaf: 'Large, glossy, unlobed oval leaves',
    familyCue: 'Magnolia family'
  },
  CORNUS: {
    habit: 'Tiered horizontal branching layers',
    bark: 'Blocky dark grey-brown checking on older trunks',
    leaf: 'Opposite oval leaves with curving parallel veins',
    familyCue: 'Dogwood family'
  },
  QUERCUS: {
    habit: 'Sturdy open frame with wide heavy limbs',
    bark: 'Deeply ridged grey-brown bark',
    leaf: 'Distinctively lobed or bristle-tipped oak outline',
    familyCue: 'Oak family'
  },
  TILIA: {
    habit: 'Dense, tidy pyramidal to domed avenue crown',
    bark: 'Light grey with long vertical interlacing ridges',
    leaf: 'Heart-shaped, asymmetric base with toothed edge',
    familyCue: 'Linden family'
  },
  ULMUS: {
    habit: 'High arching vase canopy shading streets',
    bark: 'Interlocking corky grey-brown ridges',
    leaf: 'Uneven slanted base, double-toothed margin',
    familyCue: 'Elm family'
  },
  FRAXINUS: {
    habit: 'Upright oval crown with sturdy twig tips',
    bark: 'Diamond-patterned grey interlacing ridges',
    leaf: 'Opposite compound leaves made of 5–9 leaflets',
    familyCue: 'Ash family'
  },
  BETULA: {
    habit: 'Airy narrow-to-weeping outline with fine twigs',
    bark: 'Peeling papery white, cream, or amber with dark lenticels',
    leaf: 'Triangular to diamond-shaped with saw-toothed edge',
    familyCue: 'Birch family'
  },
  FAGUS: {
    habit: 'Broad low-branched dome casting deep shade',
    bark: 'Distinctive smooth slate-grey skin',
    leaf: 'Oval with wavy margins and straight parallel veins',
    familyCue: 'Beech family'
  },
  PLATANUS: {
    habit: 'Massive high-arching urban avenue crown',
    bark: 'Mottled camouflage exfoliating plates of cream, olive, and grey',
    leaf: 'Wide 3–5 lobed maple-like leaves arranged alternately',
    familyCue: 'Plane tree family'
  },
  CERCIDIPHYLLUM: {
    habit: 'Graceful pyramidal to rounded symmetrical frame',
    bark: 'Shaggy grey-brown vertical strips with age',
    leaf: 'Opposite rounded heart-shaped leaves with scalloped edges',
    familyCue: 'Katsura family'
  },
  GINKGO: {
    habit: 'Angular architectural branches forming a narrow spire',
    bark: 'Deeply furrowed ash-grey to corky ridges',
    leaf: 'Unmistakable fan-shaped leaf with radiating veins',
    familyCue: 'Ginkgo family'
  },
  THUJA: {
    habit: 'Tall conical evergreen spire',
    bark: 'Fibrous reddish-brown stripping in vertical ribbons',
    leaf: 'Flat overlapping scale-like evergreen sprays',
    familyCue: 'Western red cedar family'
  },
  PSEUDOTSUGA: {
    habit: 'Towering coastal evergreen with slightly drooping branch tips',
    bark: 'Thick reddish-brown deeply fissured plates',
    leaf: 'Soft single needles spiralling around twigs',
    familyCue: 'Douglas-fir family'
  },
  CEDRUS: {
    habit: 'Wide horizontal cedar tiers flattening with maturity',
    bark: 'Dark grey breaking into scaly rectangular plates',
    leaf: 'Short stiff needles clustered in rosette tufts',
    familyCue: 'True cedar family'
  },
  AESCULUS: {
    habit: 'Stately broad rounded crown with stout curved twigs',
    bark: 'Dark grey flaking in large irregular plates',
    leaf: 'Opposite fan of 5–7 radiating leaflets',
    familyCue: 'Horse-chestnut family'
  },
  CRATAEGUS: {
    habit: 'Compact rounded crown with zigzagging thorny twigs',
    bark: 'Fissured grey-brown with small flaky ridges',
    leaf: 'Small deeply lobed or toothed glossy leaves',
    familyCue: 'Hawthorn family'
  },
  PYRUS: {
    habit: 'Neat upright oval to teardrop street-tree form',
    bark: 'Checkered dark grey-brown bark',
    leaf: 'Glossy leathery oval leaves on slender stalks',
    familyCue: 'Pear family'
  },
  SORBUS: {
    habit: 'Slender upright-to-rounded airy street tree',
    bark: 'Smooth pewter-grey with pale horizontal lenticels',
    leaf: 'Feathery compound leaves with narrow toothed leaflets',
    familyCue: 'Rowan & mountain-ash family'
  },
  LIQUIDAMBAR: {
    habit: 'Symmetrical pyramidal silhouette maturing upright',
    bark: 'Deep grey ridges; twigs often carry corky wings',
    leaf: 'Star-shaped 5–7 pointed glossy leaves',
    familyCue: 'Sweetgum family'
  },
  LIRIODENDRON: {
    habit: 'Straight tall trunk rising to a high broad crown',
    bark: 'Uniform light grey neat diamond furrows',
    leaf: 'Four-lobed square-cut leaf tip resembling a tulip outline',
    familyCue: 'Tuliptree family'
  },
  CATALPA: {
    habit: 'Open sculptural limbs with coarse twigs',
    bark: 'Twisted grey-brown shaggy plates',
    leaf: 'Very large heart-shaped leaves in whorls of three',
    familyCue: 'Catalpa family'
  },
  ROBINIA: {
    habit: 'Irregular airy high-branched canopy',
    bark: 'Deep rope-like twisting dark brown furrows',
    leaf: 'Compound feathers of small rounded oval leaflets',
    familyCue: 'Locust family'
  },
  CARPINUS: {
    habit: 'Narrow columnar or tidy oval avenue canopy',
    bark: 'Smooth muscular fluted slate-grey trunk',
    leaf: 'Sharply double-toothed oval leaves with sunken parallel veins',
    familyCue: 'Hornbeam family'
  },
  FICUS: {
    habit: 'Low spreading multi-stemmed or rounded architectural crown',
    bark: 'Smooth pewter-grey with pale scars',
    leaf: 'Thick textured deeply lobed palmate leaves',
    familyCue: 'Fig family'
  }
});
