export const SITE = 'https://farmsandextracts.com'

export const PRODUCT_PAGES = [
  {
    "name": "Miracle Berry (Asowa)",
    "slug": "miracle-berry",
    "botanical": "Synsepalum dulcificum",
    "description": "Miracle berry ingredients for bulk sourcing and product development.",
    "details": "Miracle berry contains miraculin, a naturally occurring taste-modifying glycoprotein. Ingredient selection should consider fruit preparation, processing temperature, storage conditions and intended sensory performance.",
    "requirements": "Specify fruit or ingredient format, quantity, storage conditions, intended application and destination market."
  },
  {
    "name": "Thaumatin",
    "slug": "thaumatin",
    "botanical": "Thaumatococcus daniellii",
    "description": "Thaumatin and botanical raw materials for ingredient sourcing and formulation enquiries.",
    "details": "We offer pure freeze-dried arils and powdered freeze-dried arils without added preservatives or additives unless otherwise agreed. These materials are distinct from purified thaumatin protein. Please identify the grade and ingredient format required.",
    "requirements": "Specify aril or purified ingredient requirements, target protein content, analytical parameters, order quantity, packaging and destination market."
  },
  {
    "name": "Pentadiplandra brazzeana",
    "slug": "pentadiplandra-brazzeana",
    "botanical": "Pentadiplandra brazzeana",
    "description": "Pentadiplandra brazzeana botanical ingredients for research and product development enquiries.",
    "details": "The fruit contains brazzein, a naturally occurring sweet protein of interest in sensory research. Botanical availability, processing requirements and ingredient functionality are assessed individually.",
    "requirements": "Specify botanical material, preparation method, research objective, estimated quantity and analytical requirements."
  },
  {
    "name": "Kombo Butter",
    "slug": "kombo-butter",
    "botanical": "Pycnanthus angolensis",
    "description": "Kombo butter for bulk botanical ingredient sourcing and formulation enquiries.",
    "details": "Kombo butter is obtained from the seeds of Pycnanthus angolensis. Its colour, aroma, lipid composition and physical characteristics are relevant to cosmetic and specialty formulation.",
    "requirements": "Specify processing grade, fatty acid profile, acid value, peroxide value, quantity and packaging."
  },
  {
    "name": "Hibiscus Seed Oil",
    "slug": "hibiscus-seed-oil",
    "botanical": "Hibiscus sabdariffa",
    "description": "Hibiscus seed oil for bulk ingredient supply and formulation enquiries.",
    "details": "Hibiscus sabdariffa seed oil is a botanical lipid ingredient suitable for evaluation in cosmetic formulations. Processing conditions and analytical quality should be agreed before supply.",
    "requirements": "Specify extraction preferences, fatty acid profile, acid value, peroxide value, order quantity and packaging."
  },
  {
    "name": "Bixin (Bixa orellana)",
    "slug": "bixin",
    "botanical": "Bixa orellana",
    "description": "Bixin and annatto botanical ingredients for natural colour formulation enquiries.",
    "details": "Bixin is a naturally occurring carotenoid pigment associated with annatto seeds. Colour performance depends on concentration, dispersion characteristics and formulation conditions.",
    "requirements": "Specify target pigment concentration, formulation medium, intended application, quantity and destination market."
  },
  {
    "name": "Desmodium adscendens",
    "slug": "desmodium-adscendens",
    "botanical": "Desmodium adscendens",
    "description": "Desmodium adscendens botanical raw materials for bulk sourcing enquiries.",
    "details": "Known locally as Asoma, Desmodium adscendens leaf material is relevant to botanical ingredient characterization and extraction research.",
    "requirements": "Specify plant part, particle size, moisture limit, botanical authentication, contaminant testing and quantity."
  },
  {
    "name": "Chrysanthellum americanum (Ghanaian Wild-Harvested Aerial Parts)",
    "slug": "chrysanthellum-americanum",
    "botanical": "Chrysanthellum americanum",
    "description": "Chrysanthellum americanum aerial parts for botanical raw material sourcing enquiries.",
    "details": "Chrysanthellum americanum aerial parts contain phytochemicals of research interest, including flavonoids and saponins. Material quality should be established through agreed identity and analytical requirements.",
    "requirements": "Specify preparation format, particle size, moisture limit, analytical documentation, quantity and packaging."
  }
]

export function productPagePath(name) {
  const page = PRODUCT_PAGES.find(p => p.name === name)
  return page ? `/products/${page.slug}/` : null
}
