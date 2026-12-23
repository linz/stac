import Ajv from 'ajv';
import { promises as fs } from 'fs';
import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import { AjvOptions, DefaultTimeoutMillis } from '../../../validation.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(__dirname, '..', 'schema.json');
const examplePath = join(__dirname, '..', 'examples/item.json');

describe('Flood item', { timeout: DefaultTimeoutMillis }, () => {
  let validate;
  const ajv = new Ajv(AjvOptions);

  before(async () => {
    const data = JSON.parse(await fs.readFile(schemaPath));
    validate = await ajv.compileAsync(data);
  });

  it('Example should pass validation', async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
  });

  const allowedValues = {
    'flood:event_probability_type': ['AEP', 'Named Event'],
    'flood:temporal_coverage': ['Baseline', 'Future', 'Historic'],
    'flood:flood_sources': [['Fluvial'], ['Pluvial'], ['Coastal'], ['Fluvial', 'Pluvial', 'Coastal']],
    'flood:land_use_type': [
      'Pre-development',
      'Existing development',
      'Future Development',
      'Maximum probable development',
    ],
    'flood:storm_duration': [1, 24],
    'flood:aep_percent': [0.5, 100],
  };
  for (const [field, values] of Object.entries(allowedValues)) {
    for (const value of values) {
      it(`Example with '${field}' of ${JSON.stringify(value)} should pass validation`, async () => {
        // given
        const example = JSON.parse(await fs.readFile(examplePath));
        example.properties[field] = value;

        // when
        const valid = validate(example);

        // then
        assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
      });
    }
  }

  const invalidProperties = [
    { field: 'flood:event_probability_type', value: 'ARI', message: 'must be equal to one of the allowed values' },
    {
      field: 'flood:temporal_coverage',
      value: 'Historical event',
      message: 'must be equal to one of the allowed values',
    },
    {
      field: 'flood:land_use_type',
      value: 'existing development',
      message: 'must be equal to one of the allowed values',
    },
    { field: 'flood:flood_sources', value: 'Fluvial', message: 'must be array' },
    { field: 'flood:flood_sources', value: [], message: 'must NOT have fewer than 1 items' },
    {
      field: 'flood:flood_sources',
      value: ['Fluvial', 'Fluvial'],
      message: 'must NOT have duplicate items (items ## 1 and 0 are identical)',
    },
    {
      field: 'flood:flood_sources',
      value: ['Tsunami'],
      message: 'must be equal to one of the allowed values',
      path: '/0',
    },
    { field: 'flood:aep_percent', value: 0, message: 'must be > 0' },
    { field: 'flood:aep_percent', value: 100.1, message: 'must be <= 100' },
    { field: 'flood:storm_duration', value: 0, message: 'must be >= 1' },
    { field: 'flood:storm_duration', value: 1.5, message: 'must be integer' },
    { field: 'flood:simulation_name', value: '', message: 'must NOT have fewer than 1 characters' },
    { field: 'flood:simulation_purpose', value: '', message: 'must NOT have fewer than 1 characters' },
    { field: 'flood:simulation_purpose_description', value: '', message: 'must NOT have fewer than 1 characters' },
    { field: 'flood:simulation_description', value: null, message: 'must be string' },
  ];
  for (const { field, value, message, path = '' } of invalidProperties) {
    it(`Example with '${field}' of ${JSON.stringify(value)} should fail validation`, async () => {
      // given
      const example = JSON.parse(await fs.readFile(examplePath));
      example.properties[field] = value;

      // when
      const valid = validate(example);

      // then
      assert.equal(valid, false);
      assert.equal(
        validate.errors.some(
          (error) => error.message === message && error.instancePath === `/properties/${field}${path}`,
        ),
        true,
        JSON.stringify(validate.errors),
      );
    });
  }

  it("Example of an AEP event without 'flood:aep_percent' should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    delete example.properties['flood:aep_percent'];

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some(
        (error) =>
          error.message === "must have required property 'flood:aep_percent'" && error.instancePath === '/properties',
      ),
      true,
      JSON.stringify(validate.errors),
    );
  });

  it("Example of a named event without 'flood:aep_percent' should pass validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example.properties['flood:event_probability_type'] = 'Named Event';
    delete example.properties['flood:aep_percent'];

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
  });

  it("Example without 'flood:' properties should pass validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example.properties = { datetime: '2026-12-11T05:00:39Z' };

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
  });

  it("Example with asset 'flood:extent_depth_threshold_m' of 0 should pass validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example.assets['flood-extent']['flood:extent_depth_threshold_m'] = 0;

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
  });

  const invalidAssetFields = [
    ['flood:extent_derivation_method', '', 'must NOT have fewer than 1 characters'],
    ['flood:extent_depth_threshold_m', -0.1, 'must be >= 0'],
    ['flood:extent_depth_threshold_m', '0.05', 'must be number'],
    ['flood:extent_simplification_method', '', 'must NOT have fewer than 1 characters'],
  ];
  for (const [field, value, message] of invalidAssetFields) {
    it(`Example with asset '${field}' of ${JSON.stringify(value)} should fail validation`, async () => {
      // given
      const example = JSON.parse(await fs.readFile(examplePath));
      example.assets['flood-extent'][field] = value;

      // when
      const valid = validate(example);

      // then
      assert.equal(valid, false);
      assert.equal(
        validate.errors.some(
          (error) => error.message === message && error.instancePath === `/assets/flood-extent/${field}`,
        ),
        true,
        JSON.stringify(validate.errors),
      );
    });
  }

  it("Example with unknown 'flood:' property should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example.properties['flood:unknown'] = 'value';

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some(
        (error) => error.message === 'must NOT have additional properties' && error.instancePath === '/properties',
      ),
      true,
      JSON.stringify(validate.errors),
    );
  });

  for (const field of ['flood:unknown', 'flood:aep_percent']) {
    it(`Example with asset '${field}' should fail validation`, async () => {
      // given
      const example = JSON.parse(await fs.readFile(examplePath));
      example.assets['flood-extent'][field] = 1;

      // when
      const valid = validate(example);

      // then
      assert.equal(valid, false);
      assert.equal(
        validate.errors.some(
          (error) =>
            error.message === 'must NOT have additional properties' && error.instancePath === '/assets/flood-extent',
        ),
        true,
        JSON.stringify(validate.errors),
      );
    });
  }
});
