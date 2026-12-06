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

## Collection Fields

| Field Name                   | Type                          | Description                                                               |
| ---------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| flood:modelling_project_name | string                        | **REQUIRED**. Name of the flood modelling project, at least 3 characters. |
| flood:model                  | [Model Object](#model-object) | **REQUIRED**. Details of the flood model.                                 |

Omit any field that has no value.

### Model Object

| Field Name                        | Type    | Description                                                                      |
| --------------------------------- | ------- | -------------------------------------------------------------------------------- |
| software                          | string  | Modelling software and version, e.g. `TUFLOW HPC 2023-03-AE`.                    |
| topography                        | string  | Terrain data used by the model, e.g. `Taranaki LiDAR 1m DEM (2021)`.             |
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
- `flood:climate_scenario`
- `flood:output_type`

## Item Fields

These fields are provisional, until the item fields are agreed.

### Item Properties

| Field Name              | Type   | Description                                                                                                    |
| ----------------------- | ------ | -------------------------------------------------------------------------------------------------------------- |
| flood:aep_percent       | number | Annual exceedance probability of the modelled event, as a percentage greater than 0 and at most 100, e.g. `1`. |
| flood:temporal_coverage | string | Time period the model represents, e.g. `Baseline`.                                                             |
| flood:climate_scenario  | string | Climate change scenario the model represents.                                                                  |

### Asset Fields

| Field Name        | Type   | Description                                |
| ----------------- | ------ | ------------------------------------------ |
| flood:output_type | string | Type of model output, e.g. `Flood extent`. |

## Contributing

All contributions are subject to the
[STAC Specification Code of Conduct](https://github.com/radiantearth/stac-spec/blob/master/CODE_OF_CONDUCT.md).
For contributions, please follow the
[STAC specification contributing guide](https://github.com/radiantearth/stac-spec/blob/master/CONTRIBUTING.md).
