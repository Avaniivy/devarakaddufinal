import * as zod from "zod";

/**
 * Returns server health status
 * @summary Health check
 */
export const HealthCheckResponse = zod.object({
  status: zod.string(),
});

/**
 * @summary List all sacred groves
 */
export const ListGrovesQueryParams = zod.object({
  search: zod.coerce.string().optional(),
  groveType: zod.coerce.string().optional(),
  state: zod.coerce.string().optional(),
});

export const ListGrovesResponseItem = zod.object({
  id: zod.number(),
  name: zod.string(),
  groveType: zod.string().describe("e.g. Kaavu, Bana, Devarakadu, Oran, Sarna"),
  state: zod.string(),
  district: zod.string(),
  deity: zod.string().nullish(),
  description: zod.string(),
  area: zod.string().nullish(),
  conservationStatus: zod
    .string()
    .describe("e.g. Well-preserved, Threatened, Critical"),
  latitude: zod.number().nullish(),
  longitude: zod.number().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});
export const ListGrovesResponse = zod.array(ListGrovesResponseItem);

/**
 * @summary Create a new grove
 */
export const CreateGroveBody = zod.object({
  name: zod.string(),
  groveType: zod.string(),
  state: zod.string(),
  district: zod.string(),
  deity: zod.string().nullish(),
  description: zod.string(),
  area: zod.string().nullish(),
  conservationStatus: zod.string(),
  latitude: zod.number().nullish(),
  longitude: zod.number().nullish(),
  imageUrl: zod.string().nullish(),
});

/**
 * @summary Summary statistics about groves
 */
export const GetGrovesSummaryResponse = zod.object({
  total: zod.number(),
  byType: zod.array(
    zod.object({
      groveType: zod.string(),
      count: zod.number(),
    }),
  ),
  byState: zod.array(
    zod.object({
      state: zod.string(),
      count: zod.number(),
    }),
  ),
  byStatus: zod.array(
    zod.object({
      conservationStatus: zod.string(),
      count: zod.number(),
    }),
  ),
});

/**
 * @summary Get a grove by ID
 */
export const GetGroveParams = zod.object({
  id: zod.coerce.number(),
});

export const GetGroveResponse = zod.object({
  id: zod.number(),
  name: zod.string(),
  groveType: zod.string().describe("e.g. Kaavu, Bana, Devarakadu, Oran, Sarna"),
  state: zod.string(),
  district: zod.string(),
  deity: zod.string().nullish(),
  description: zod.string(),
  area: zod.string().nullish(),
  conservationStatus: zod
    .string()
    .describe("e.g. Well-preserved, Threatened, Critical"),
  latitude: zod.number().nullish(),
  longitude: zod.number().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});

/**
 * @summary Update a grove
 */
export const UpdateGroveParams = zod.object({
  id: zod.coerce.number(),
});

export const UpdateGroveBody = zod.object({
  name: zod.string().optional(),
  groveType: zod.string().optional(),
  state: zod.string().optional(),
  district: zod.string().optional(),
  deity: zod.string().nullish(),
  description: zod.string().optional(),
  area: zod.string().nullish(),
  conservationStatus: zod.string().optional(),
  latitude: zod.number().nullish(),
  longitude: zod.number().nullish(),
  imageUrl: zod.string().nullish(),
});

export const UpdateGroveResponse = zod.object({
  id: zod.number(),
  name: zod.string(),
  groveType: zod.string().describe("e.g. Kaavu, Bana, Devarakadu, Oran, Sarna"),
  state: zod.string(),
  district: zod.string(),
  deity: zod.string().nullish(),
  description: zod.string(),
  area: zod.string().nullish(),
  conservationStatus: zod
    .string()
    .describe("e.g. Well-preserved, Threatened, Critical"),
  latitude: zod.number().nullish(),
  longitude: zod.number().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});

/**
 * @summary Delete a grove
 */
export const DeleteGroveParams = zod.object({
  id: zod.coerce.number(),
});

/**
 * @summary List species found in a grove
 */
export const ListGroveSpeciesParams = zod.object({
  groveId: zod.coerce.number(),
});

export const ListGroveSpeciesResponseItem = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  commonName: zod.string(),
  scientificName: zod.string(),
  conservationStatus: zod
    .string()
    .describe("e.g. Endangered, Vulnerable, Least Concern"),
  description: zod.string(),
  medicinalUses: zod.string().nullish(),
  culturalSignificance: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});
export const ListGroveSpeciesResponse = zod.array(ListGroveSpeciesResponseItem);

/**
 * @summary List legends for a grove
 */
export const ListGroveLegendsParams = zod.object({
  groveId: zod.coerce.number(),
});

export const ListGroveLegendsResponseItem = zod.object({
  id: zod.number(),
  groveId: zod.number(),
  title: zod.string(),
  legendType: zod.string().describe("traditional or scientific"),
  content: zod.string(),
  deity: zod.string().nullish(),
  source: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});
export const ListGroveLegendsResponse = zod.array(ListGroveLegendsResponseItem);

/**
 * @summary List alerts for a specific grove
 */
export const ListGroveAlertsParams = zod.object({
  groveId: zod.coerce.number(),
});

export const ListGroveAlertsResponseItem = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  groveName: zod.string().nullish(),
  alertType: zod
    .string()
    .describe("e.g. tree_cutting, waste_dumping, encroachment, fire, other"),
  description: zod.string(),
  status: zod.string().describe("reported, investigating, resolved"),
  reportedBy: zod.string().nullish(),
  location: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
  updatedAt: zod.coerce.date(),
});
export const ListGroveAlertsResponse = zod.array(ListGroveAlertsResponseItem);

/**
 * @summary List all species
 */
export const ListSpeciesQueryParams = zod.object({
  search: zod.coerce.string().optional(),
  conservationStatus: zod.coerce.string().optional(),
});

export const ListSpeciesResponseItem = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  commonName: zod.string(),
  scientificName: zod.string(),
  conservationStatus: zod
    .string()
    .describe("e.g. Endangered, Vulnerable, Least Concern"),
  description: zod.string(),
  medicinalUses: zod.string().nullish(),
  culturalSignificance: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});
export const ListSpeciesResponse = zod.array(ListSpeciesResponseItem);

/**
 * @summary Add a new species record
 */
export const CreateSpeciesBody = zod.object({
  groveId: zod.number().nullish(),
  commonName: zod.string(),
  scientificName: zod.string(),
  conservationStatus: zod.string(),
  description: zod.string(),
  medicinalUses: zod.string().nullish(),
  culturalSignificance: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
});

/**
 * @summary Get a species by ID
 */
export const GetSpeciesParams = zod.object({
  id: zod.coerce.number(),
});

export const GetSpeciesResponse = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  commonName: zod.string(),
  scientificName: zod.string(),
  conservationStatus: zod
    .string()
    .describe("e.g. Endangered, Vulnerable, Least Concern"),
  description: zod.string(),
  medicinalUses: zod.string().nullish(),
  culturalSignificance: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});

/**
 * @summary List all myths and legends
 */
export const ListLegendsQueryParams = zod.object({
  legendType: zod.enum(["traditional", "scientific"]).optional(),
});

export const ListLegendsResponseItem = zod.object({
  id: zod.number(),
  groveId: zod.number(),
  title: zod.string(),
  legendType: zod.string().describe("traditional or scientific"),
  content: zod.string(),
  deity: zod.string().nullish(),
  source: zod.string().nullish(),
  createdAt: zod.coerce.date(),
});
export const ListLegendsResponse = zod.array(ListLegendsResponseItem);

/**
 * @summary Add a new legend
 */
export const CreateLegendBody = zod.object({
  groveId: zod.number(),
  title: zod.string(),
  legendType: zod.string(),
  content: zod.string(),
  deity: zod.string().nullish(),
  source: zod.string().nullish(),
});

/**
 * @summary List all conservation alerts
 */
export const ListAlertsQueryParams = zod.object({
  status: zod.enum(["reported", "investigating", "resolved"]).optional(),
  alertType: zod.coerce.string().optional(),
});

export const ListAlertsResponseItem = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  groveName: zod.string().nullish(),
  alertType: zod
    .string()
    .describe("e.g. tree_cutting, waste_dumping, encroachment, fire, other"),
  description: zod.string(),
  status: zod.string().describe("reported, investigating, resolved"),
  reportedBy: zod.string().nullish(),
  location: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
  updatedAt: zod.coerce.date(),
});
export const ListAlertsResponse = zod.array(ListAlertsResponseItem);

/**
 * @summary Report a new conservation alert
 */
export const CreateAlertBody = zod.object({
  groveId: zod.number().nullish(),
  groveName: zod.string().nullish(),
  alertType: zod.string(),
  description: zod.string(),
  reportedBy: zod.string().nullish(),
  location: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
});

/**
 * @summary Get alert statistics
 */
export const GetAlertStatsResponse = zod.object({
  total: zod.number(),
  reported: zod.number(),
  investigating: zod.number(),
  resolved: zod.number(),
  byType: zod.array(
    zod.object({
      alertType: zod.string(),
      count: zod.number(),
    }),
  ),
});

/**
 * @summary Get an alert by ID
 */
export const GetAlertParams = zod.object({
  id: zod.coerce.number(),
});

export const GetAlertResponse = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  groveName: zod.string().nullish(),
  alertType: zod
    .string()
    .describe("e.g. tree_cutting, waste_dumping, encroachment, fire, other"),
  description: zod.string(),
  status: zod.string().describe("reported, investigating, resolved"),
  reportedBy: zod.string().nullish(),
  location: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
  updatedAt: zod.coerce.date(),
});

/**
 * @summary Update alert status
 */
export const UpdateAlertParams = zod.object({
  id: zod.coerce.number(),
});

export const UpdateAlertBody = zod.object({
  status: zod.enum(["reported", "investigating", "resolved"]).optional(),
  description: zod.string().optional(),
});

export const UpdateAlertResponse = zod.object({
  id: zod.number(),
  groveId: zod.number().nullish(),
  groveName: zod.string().nullish(),
  alertType: zod
    .string()
    .describe("e.g. tree_cutting, waste_dumping, encroachment, fire, other"),
  description: zod.string(),
  status: zod.string().describe("reported, investigating, resolved"),
  reportedBy: zod.string().nullish(),
  location: zod.string().nullish(),
  imageUrl: zod.string().nullish(),
  createdAt: zod.coerce.date(),
  updatedAt: zod.coerce.date(),
});

/**
 * @summary Request a presigned URL for file upload
 */

export const RequestUploadUrlBody = zod.object({
  name: zod.string().min(1),
  size: zod.number().min(1),
  contentType: zod.string().min(1),
});

export const RequestUploadUrlResponse = zod.object({
  uploadURL: zod.string().url(),
  objectPath: zod.string(),
  metadata: zod
    .object({
      name: zod.string().min(1),
      size: zod.number().min(1),
      contentType: zod.string().min(1),
    })
    .optional(),
});

/**
 * @summary Serve a public asset
 */
export const GetPublicObjectParams = zod.object({
  filePath: zod.coerce.string(),
});

/**
 * @summary Serve an uploaded object
 */
export const GetStorageObjectParams = zod.object({
  objectPath: zod.coerce.string(),
});
