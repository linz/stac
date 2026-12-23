# Flood Extension Specification

- **Title:** Flood
- **Identifier:**
  <https://stac.linz.govt.nz/_STAC_VERSION_/flood/schema.json>
- **Field Name Prefix:** flood
- **Scope:** Item, Collection
- **Extension
  [Maturity Classification](https://github.com/radiantearth/stac-spec/tree/master/extensions/README.md#extension-maturity):**
  Proposal
- **Owner**: @linz/li-topo-data-engineering

This document explains the Flood Extension to the
[SpatioTemporal Asset Catalog](https://github.com/radiantearth/stac-spec) (STAC)
specification. It describes flood model outputs, such as flood extents, published to the
`nz-flood-map` Open Data Registry bucket. There is one collection per flood modelling project.

- Examples:
  - [Collection example](https://stac.linz.govt.nz/_STAC_VERSION_/flood/examples/collection.json): Shows the basic usage of the
    extension in a STAC Collection
  - [Item example](https://stac.linz.govt.nz/_STAC_VERSION_/flood/examples/item.json): Shows the basic usage of the extension
    in a STAC Item
- [JSON Schema](https://stac.linz.govt.nz/_STAC_VERSION_/flood/schema.json)
- [Changelog](https://stac.linz.govt.nz/_STAC_VERSION_/flood/CHANGELOG.md)

Omit any field that has no value.

## Collection Fields

| Field Name                   | Type                          | Description                                                               |
| ---------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| flood:modelling_project_name | string                        | **REQUIRED**. Name of the flood modelling project, at least 3 characters. |
| flood:model                  | [Model Object](#model-object) | **REQUIRED**. Details of the flood model.                                 |

### Model Object

| Field Name                        | Type    | Description                                                                      |
| --------------------------------- | ------- | -------------------------------------------------------------------------------- |
| software                          | string  | Modelling software and version, e.g. `TUFLOW HPC 2023-03-AE`.                    |
| topography                        | string  | Terrain data used by the model, e.g. `Canterbury LiDAR 1 m DEM (2023)`.          |
| purpose                           | string  | Purpose of the model, e.g. `Unknown`.                                            |
| purpose_description               | string  | Description of the purpose of the model.                                         |
| is_calibrated                     | boolean | Whether the model is calibrated.                                                 |
| calibration_notes                 | string  | Notes on the model calibration.                                                  |
| is_validated                      | boolean | Whether the model is validated.                                                  |
| validation_method                 | string  | How the model was validated.                                                     |
| assumptions_and_known_limitations | string  | Assumptions and known limitations of the model.                                  |
| hydraulic_feature_gaps            | string  | Hydraulic features, such as structures, missing from or simplified in the model. |

### Summaries

A collection summarises the values of its items in `summaries`, each as an array of distinct values:

- `flood:aep_percent`
- `flood:temporal_coverage`

## Item Properties

| Field Name                           | Type     | Description                                                                                                                                                             |
| ------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| flood:event_probability_type         | string   | How the probability of the modelled event is given. One of `AEP` (annual exceedance probability) or `Named Event`.                                                      |
| flood:aep_percent                    | number   | Annual exceedance probability of the modelled event, as a percentage greater than 0 and at most 100, e.g. `1`. **REQUIRED** if `flood:event_probability_type` is `AEP`. |
| flood:temporal_coverage              | string   | Time period the simulation represents. One of `Baseline`, `Future` or `Historic`.                                                                                       |
| flood:flood_sources                  | [string] | Sources of the flooding. One or more of `Fluvial`, `Pluvial` or `Coastal`.                                                                                              |
| flood:land_use_type                  | string   | Land use the simulation assumes. One of `Pre-development`, `Existing development`, `Future Development` or `Maximum probable development`.                              |
| flood:storm_duration                 | integer  | Duration of the modelled storm in hours, at least 1.                                                                                                                    |
| flood:simulation_name                | string   | Name of the simulation, unique within the model.                                                                                                                        |
| flood:simulation_purpose             | string   | Purpose of the simulation.                                                                                                                                              |
| flood:simulation_purpose_description | string   | Description of the purpose of the simulation.                                                                                                                           |
| flood:simulation_description         | string   | Description of the simulation.                                                                                                                                          |

## Asset Fields

| Field Name                         | Type   | Description                                                                           |
| ---------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| flood:extent_derivation_method     | string | How the flood extent was derived from the model results.                              |
| flood:extent_depth_threshold_m     | number | Minimum water depth included in the flood extent, in metres, at least 0, e.g. `0.05`. |
| flood:extent_simplification_method | string | How the flood extent was simplified.                                                  |

## Contributing

All contributions are subject to the
[STAC Specification Code of Conduct](https://github.com/radiantearth/stac-spec/blob/master/CODE_OF_CONDUCT.md).
For contributions, please follow the
[STAC specification contributing guide](https://github.com/radiantearth/stac-spec/blob/master/CONTRIBUTING.md).
