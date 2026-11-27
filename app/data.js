// Iceland in Numbers — every figure with its source and year.
// All figures verified against Statistics Iceland, Eurostat, the IMF,
// the World Bank, the Icelandic Tourist Board and the Icelandic Met Office
// (checked 28 Nov 2026). Nothing here is estimated by this site except
// values explicitly marked "computed".

const SOURCES = {
  statice: "Statistics Iceland (Hagstofa Íslands)",
  eurostat: "Eurostat",
  orkustofnun: "Orkustofnun — National Energy Authority",
  imf: "IMF, World Economic Outlook",
  worldbank: "World Bank, World Development Indicators",
  touristboard: "Icelandic Tourist Board",
  metoffice: "Icelandic Met Office (Veðurstofa Íslands)",
  ilo: "ILOSTAT / International Labour Organization",
  un: "United Nations, World Population Prospects",
  esa: "European Space Agency (ESA)",
  destatis: "Destatis country profile (compiles WB-WDI / IMF / ILOSTAT)",
};

const SITE_META = {
  country: "Iceland",
  name: "Iceland in Numbers",
  tagline: "One island, measured.",
  intro:
    "Iceland is a country of about 390,000 people on a volcanic island in the North Atlantic. " +
    "Almost all of its electricity is renewable, nine in ten homes are heated by the ground " +
    "beneath them, and six times as many visitors arrive each year as there are residents. " +
    "Every figure on this site names its source and its year.",
  updated: "28 November 2026",
};

// Headline indicators shown on the home page.
const HEADLINES = [
  { label: "Population", value: "383,726", note: "1 January 2024", source: SOURCES.statice },
  { label: "Renewable electricity", value: "99.98%", note: "share of generation, 2024", source: SOURCES.eurostat },
  { label: "Homes heated by geothermal", value: "~90%", note: "share of home heating, 2020", source: SOURCES.orkustofnun },
  { label: "Foreign visitors", value: "2.26 million", note: "arrivals, 2024", source: SOURCES.touristboard },
];

// The extremes: what makes Iceland unlike anywhere else.
const EXTREMES = [
  { value: "30", label: "active volcanic systems", source: SOURCES.metoffice },
  { value: "11%", label: "of the land under glaciers", source: SOURCES.esa },
  { value: "~8,000 km²", label: "Vatnajökull — Europe's largest glacier", source: SOURCES.esa },
  { value: "82.8 yrs", label: "life expectancy at birth, 2024", source: SOURCES.worldbank },
  { value: "4 / km²", label: "population density, 2024", source: SOURCES.worldbank },
  { value: "160+", label: "eruptions since settlement (9th c.)", source: SOURCES.metoffice },
];

// Population on 1 January each year (Statistics Iceland, via citypopulation.de).
const POPULATION_SERIES = [
  { year: 2000, value: 279049 },
  { year: 2005, value: 293577 },
  { year: 2010, value: 317630 },
  { year: 2015, value: 323024 },
  { year: 2020, value: 354042 },
  { year: 2024, value: 383726 },
  { year: 2025, value: 389444 },
  { year: 2026, value: 394324 },
];

// Foreign visitors per year (Icelandic Tourist Board, via Keflavík departures).
const TOURISM_SERIES = [
  { year: 2015, value: 1261938 },
  { year: 2016, value: 1767726 },
  { year: 2017, value: 2195271 },
  { year: 2018, value: 2315925 },
  { year: 2019, value: 1986153 },
  { year: 2020, value: 482108 },
  { year: 2021, value: 687691 },
  { year: 2022, value: 1696785 },
  { year: 2023, value: 2214182 },
  { year: 2024, value: 2261391 },
];

// Consumer-price inflation, annual % (IMF WEO, via EU country factsheet).
const INFLATION_SERIES = [
  { year: 2021, value: 4.5 },
  { year: 2022, value: 8.3 },
  { year: 2023, value: 8.7 },
  { year: 2024, value: 5.9 },
  { year: 2025, value: 4.1 },
];

// Electricity generation by source, 2024 (Eurostat, nrg_ind_pehcf).
const ENERGY_MIX_2024 = [
  { label: "Hydropower", gwh: 13604, pct: 69.4 },
  { label: "Geothermal", gwh: 5986, pct: 30.5 },
  { label: "Wind", gwh: 12.7, pct: 0.06 },
  { label: "Fossil fuels", gwh: 3.3, pct: 0.02 },
];
const ENERGY_TOTAL_GWH = 19606;

// Total primary energy supply, 2021 (Orkustofnun, via ÍSOR 2023).
const PRIMARY_ENERGY_2021 = [
  { label: "Geothermal", pct: 70.4 },
  { label: "Hydropower", pct: 19.3 },
  { label: "Oil (mostly transport)", pct: 10.0 },
  { label: "Other (biofuel, wind)", pct: 0.3 },
];

// Age structure, 2024 (UN World Population Prospects; 15–64 is the residual).
const AGE_GROUPS = [
  { label: "0–14 years", pct: 17.8 },
  { label: "15–64 years", pct: 66.6 },
  { label: "65+ years", pct: 15.6 },
];

const LIFE_EXPECTANCY = [
  { label: "Women", years: 84.5 },
  { label: "Men", years: 81.2 },
  { label: "All (World Bank)", years: 82.8 },
];

// Employment by sector, 2024 (ILOSTAT, via Destatis country profile).
const EMPLOYMENT_SECTORS = [
  { label: "Services", pct: 77.9 },
  { label: "Industry", pct: 18.4 },
  { label: "Agriculture", pct: 3.7 },
];

// Regions on 1 January 2024 (Statistics Iceland, via citypopulation.de).
// Density and share are computed from these two columns.
const REGIONS = [
  { name: "Capital Region", icelandic: "Höfuðborgarsvæði", pop: 244177, area: 1062, centre: "Reykjavík" },
  { name: "Southern Peninsula", icelandic: "Suðurnes", pop: 30933, area: 829, centre: "Keflavík" },
  { name: "Southern Region", icelandic: "Suðurland", pop: 34076, area: 30835, centre: "Selfoss" },
  { name: "Western Region", icelandic: "Vesturland", pop: 17419, area: 9554, centre: "Akranes" },
  { name: "Westfjords", icelandic: "Vestfirðir", pop: 7168, area: 9409, centre: "Ísafjörður" },
  { name: "Northwestern Region", icelandic: "Norðurland vestra", pop: 7294, area: 12737, centre: "Sauðárkrókur" },
  { name: "Northeastern Region", icelandic: "Norðurland eystra", pop: 31574, area: 21968, centre: "Akureyri" },
  { name: "Eastern Region", icelandic: "Austurland", pop: 11085, area: 16412, centre: "Egilsstaðir" },
];

// Largest towns and urban areas on 1 January 2024 (Statistics Iceland).
const TOWNS = [
  { name: "Reykjavík", kind: "Municipality", pop: 136894, region: "Capital Region" },
  { name: "Keflavík–Njarðvík", kind: "Urban area", pop: 21847, region: "Southern Peninsula" },
  { name: "Kópavogur", kind: "Municipality", pop: 39335, region: "Capital Region" },
  { name: "Hafnarfjörður", kind: "Municipality", pop: 30616, region: "Capital Region" },
  { name: "Akureyri", kind: "Municipality", pop: 19812, region: "Northeastern Region" },
  { name: "Garðabær", kind: "Municipality", pop: 19088, region: "Capital Region" },
  { name: "Mosfellsbær", kind: "Municipality", pop: 13403, region: "Capital Region" },
  { name: "Akranes", kind: "Municipality", pop: 8071, region: "Western Region" },
];

// Foreign visitors by country of nationality, 2024 (Icelandic Tourist Board).
const VISITORS_BY_COUNTRY = [
  { country: "United States", visitors: 620396 },
  { country: "United Kingdom", visitors: 266246 },
  { country: "Germany", visitors: 141879 },
  { country: "Canada", visitors: 77782 },
  { country: "All other countries", visitors: 1154088 },
];

// Every indicator on the site, for the Data explorer.
const INDICATORS = [
  { name: "Population", category: "People", value: "383,726", unit: "people", year: 2024, source: SOURCES.statice, note: "1 January" },
  { name: "Population, 1 Jan 2025", category: "People", value: "389,444", unit: "people", year: 2025, source: SOURCES.statice, note: "1 January" },
  { name: "Population density", category: "People", value: "4", unit: "people / km²", year: 2024, source: SOURCES.worldbank, note: "rounded" },
  { name: "Share living in Greater Reykjavík", category: "People", value: "63%", unit: "of population", year: 2024, source: SOURCES.statice, note: "239,733 people" },
  { name: "Median age", category: "People", value: "37.1", unit: "years", year: 2024, source: SOURCES.un, note: "via populationpyramid.net" },
  { name: "Life expectancy, women", category: "People", value: "84.5", unit: "years", year: 2024, source: SOURCES.worldbank, note: "" },
  { name: "Life expectancy, men", category: "People", value: "81.2", unit: "years", year: 2024, source: SOURCES.worldbank, note: "" },
  { name: "Life expectancy, all", category: "People", value: "82.8", unit: "years", year: 2024, source: SOURCES.worldbank, note: "" },
  { name: "Population aged 0–14", category: "People", value: "17.8%", unit: "of population", year: 2024, source: SOURCES.un, note: "" },
  { name: "Population aged 65+", category: "People", value: "15.6%", unit: "of population", year: 2024, source: SOURCES.un, note: "" },
  { name: "Electricity from renewables", category: "Energy", value: "99.98%", unit: "of generation", year: 2024, source: SOURCES.eurostat, note: "" },
  { name: "Electricity from hydropower", category: "Energy", value: "69.4%", unit: "of generation", year: 2024, source: SOURCES.eurostat, note: "13,604 GWh" },
  { name: "Electricity from geothermal", category: "Energy", value: "30.5%", unit: "of generation", year: 2024, source: SOURCES.eurostat, note: "5,986 GWh" },
  { name: "Electricity generated, total", category: "Energy", value: "19,606", unit: "GWh", year: 2024, source: SOURCES.eurostat, note: "" },
  { name: "Electricity per person", category: "Energy", value: "≈50", unit: "MWh / person", year: 2024, source: SOURCES.eurostat, note: "computed from generation and population" },
  { name: "Geothermal share of primary energy", category: "Energy", value: "70.4%", unit: "of supply", year: 2021, source: SOURCES.orkustofnun, note: "via ÍSOR 2023" },
  { name: "Home heating from geothermal", category: "Energy", value: "~90%", unit: "of homes", year: 2020, source: SOURCES.orkustofnun, note: "" },
  { name: "Active volcanic systems", category: "Energy", value: "30", unit: "systems", year: 2024, source: SOURCES.metoffice, note: "Catalogue of Icelandic Volcanoes lists 33 systems in total" },
  { name: "Land under glaciers", category: "Energy", value: "11%", unit: "of land area", year: 2024, source: SOURCES.esa, note: "269 named glaciers" },
  { name: "GDP", category: "Economy", value: "$38.6 bn", unit: "current US$", year: 2025, source: SOURCES.worldbank, note: "" },
  { name: "GDP per capita", category: "Economy", value: "$98,323", unit: "current US$", year: 2025, source: SOURCES.worldbank, note: "8th of 197 economies" },
  { name: "GDP per capita, PPP", category: "Economy", value: "$84,257", unit: "int. US$", year: 2024, source: SOURCES.worldbank, note: "" },
  { name: "Real GDP growth", category: "Economy", value: "+1.3%", unit: "year on year", year: 2025, source: SOURCES.imf, note: "" },
  { name: "Inflation (CPI)", category: "Economy", value: "4.1%", unit: "annual", year: 2025, source: SOURCES.imf, note: "5.9% in 2024, 8.7% in 2023" },
  { name: "Unemployment rate", category: "Economy", value: "3.6%", unit: "of labour force", year: 2025, source: SOURCES.ilo, note: "youth (15–24): 8.7%" },
  { name: "Employment in services", category: "Economy", value: "77.9%", unit: "of employment", year: 2024, source: SOURCES.ilo, note: "industry 18.4%, agriculture 3.7%" },
  { name: "Foreign visitors", category: "Economy", value: "2,261,391", unit: "visitors", year: 2024, source: SOURCES.touristboard, note: "2nd highest on record" },
  { name: "Tourism share of GDP", category: "Economy", value: "8.8%", unit: "of GDP", year: 2025, source: SOURCES.touristboard, note: "direct contribution" },
  { name: "Visitors from the United States", category: "Economy", value: "620,396", unit: "visitors", year: 2024, source: SOURCES.touristboard, note: "largest market" },
  { name: "Land area", category: "Geography", value: "103,000", unit: "km²", year: 2024, source: "CIA World Factbook", note: "" },
  { name: "Glaciers, named", category: "Geography", value: "269", unit: "glaciers", year: 2024, source: SOURCES.esa, note: "" },
  { name: "Vatnajökull area", category: "Geography", value: "~8,000", unit: "km²", year: 2024, source: SOURCES.esa, note: "Europe's largest glacier" },
  { name: "Eruptions since settlement", category: "Geography", value: "160+", unit: "eruptions", year: 2024, source: SOURCES.metoffice, note: "settled in the 9th century" },
];
