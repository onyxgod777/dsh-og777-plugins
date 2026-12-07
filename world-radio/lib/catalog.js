/**
 * Region roster for the global station directory.
 *
 * Every ISO 3166-1 alpha-2 country code the public radio-browser directory
 * reports is assigned to one of five regions here, so the Host can query all
 * of them and the browser can group and filter the band by continent. `UN`
 * is deliberately omitted: it is a directory pseudo-country for United
 * Nations feeds, not a broadcaster country.
 *
 * Keep the ids in sync with `REGION_META` in the browser half.
 */
export const REGIONS = [
  {
    id: 'americas',
    countries: [
      'AG', 'AI', 'AR', 'AW', 'BB', 'BM', 'BO', 'BQ', 'BR', 'BS', 'BZ', 'CA', 'CL', 'CO', 'CR',
      'CU', 'CW', 'DM', 'DO', 'EC', 'FK', 'GD', 'GF', 'GL', 'GP', 'GT', 'GY', 'HN', 'HT', 'JM',
      'KN', 'KY', 'LC', 'MQ', 'MS', 'MX', 'NI', 'PA', 'PE', 'PM', 'PR', 'PY', 'SR', 'SV', 'SX',
      'TC', 'TT', 'US', 'UY', 'VC', 'VE', 'VG', 'VI',
    ],
  },
  {
    id: 'europe',
    countries: [
      'AD', 'AL', 'AM', 'AT', 'AZ', 'BA', 'BE', 'BG', 'BY', 'CH', 'CY', 'CZ', 'DE', 'DK', 'EE',
      'ES', 'FI', 'FO', 'FR', 'GB', 'GE', 'GG', 'GI', 'GR', 'HR', 'HU', 'IE', 'IM', 'IS', 'IT',
      'JE', 'LI', 'LT', 'LU', 'LV', 'MC', 'MD', 'ME', 'MK', 'MT', 'NL', 'NO', 'PL', 'PT', 'RO',
      'RS', 'RU', 'SE', 'SI', 'SK', 'SM', 'TR', 'UA', 'VA', 'XK',
    ],
  },
  {
    id: 'africa',
    countries: [
      'AO', 'BF', 'BI', 'BJ', 'BW', 'CD', 'CF', 'CG', 'CI', 'CM', 'CV', 'DJ', 'DZ', 'EG', 'ER',
      'ET', 'GA', 'GH', 'GM', 'GN', 'GQ', 'GW', 'KE', 'KM', 'LR', 'LS', 'LY', 'MA', 'MG', 'ML',
      'MR', 'MU', 'MW', 'MZ', 'NA', 'NE', 'NG', 'RE', 'RW', 'SC', 'SD', 'SH', 'SL', 'SN', 'SO',
      'SS', 'SZ', 'TD', 'TF', 'TG', 'TN', 'TZ', 'UG', 'YT', 'ZA', 'ZM', 'ZW',
    ],
  },
  {
    id: 'middleeast',
    countries: [
      'AE', 'BH', 'IL', 'IQ', 'IR', 'JO', 'KW', 'LB', 'OM', 'PS', 'QA', 'SA', 'SY', 'YE',
    ],
  },
  {
    id: 'asiapacific',
    countries: [
      'AF', 'AS', 'AQ', 'AU', 'BD', 'BN', 'BT', 'CC', 'CN', 'CX', 'FJ', 'GU', 'HK', 'ID', 'IN',
      'IO', 'JP', 'KG', 'KH', 'KI', 'KP', 'KR', 'KZ', 'LA', 'LK', 'MH', 'MM', 'MN', 'MO', 'MV',
      'MY', 'NC', 'NP', 'NR', 'NU', 'NZ', 'PF', 'PG', 'PH', 'PK', 'PW', 'SG', 'TH', 'TJ', 'TM',
      'TO', 'TV', 'TW', 'UM', 'UZ', 'VN', 'VU', 'WF', 'WS',
    ],
  },
]

/** Country code to region id. */
export const REGION_OF = new Map(
  REGIONS.flatMap(region => region.countries.map(code => [code, region.id])),
)

/**
 * Resolve one country code to its region id.
 * @param {string} code
 * @returns {string | null}
 */
export function regionOf(code) {
  return REGION_OF.get(code) || null
}
