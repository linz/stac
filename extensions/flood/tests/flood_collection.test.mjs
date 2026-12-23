import Ajv from 'ajv';
import { promises as fs } from 'fs';
import assert from 'node:assert/strict';
import { before, describe, it } from 'node:test';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import { AjvOptions, DefaultTimeoutMillis } from '../../../validation.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(__dirname, '..', 'schema.json');
const examplePath = join(__dirname, '..', 'examples/collection.json');

describe('Flood collection', { timeout: DefaultTimeoutMillis }, () => {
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

  for (const field of ['flood:modelling_project_name', 'flood:model']) {
    it(`Example without mandatory '${field}' field should fail validation`, async () => {
      // given
      const example = JSON.parse(await fs.readFile(examplePath));
      delete example[field];

      // when
      const valid = validate(example);

      // then
      assert.equal(valid, false);
      assert.equal(
        validate.errors.some(
          (error) => error.message === `must have required property '${field}'` && error.instancePath === '',
        ),
        true,
        JSON.stringify(validate.errors),
      );
    });
  }

  it("Example with too short 'flood:modelling_project_name' should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example['flood:modelling_project_name'] = 'Wa';

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some((error) => error.instancePath === '/flood:modelling_project_name'),
      true,
      JSON.stringify(validate.errors),
    );
  });

  it("Example with non-boolean 'flood:model' 'is_calibrated' should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example['flood:model']['is_calibrated'] = 'yes';

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some(
        (error) => error.message === 'must be boolean' && error.instancePath === '/flood:model/is_calibrated',
      ),
      true,
      JSON.stringify(validate.errors),
    );
  });

  it("Example with unknown 'flood:model' field should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example['flood:model']['unknown'] = 'value';

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some(
        (error) => error.message === 'must NOT have additional properties' && error.instancePath === '/flood:model',
      ),
      true,
      JSON.stringify(validate.errors),
    );
  });

  for (const aepPercent of [0, 100.1]) {
    it(`Example with 'flood:aep_percent' summary of ${aepPercent} should fail validation`, async () => {
      // given
      const example = JSON.parse(await fs.readFile(examplePath));
      example['summaries']['flood:aep_percent'] = [aepPercent];

      // when
      const valid = validate(example);

      // then
      assert.equal(valid, false);
      assert.equal(
        validate.errors.some((error) => error.instancePath === '/summaries/flood:aep_percent/0'),
        true,
        JSON.stringify(validate.errors),
      );
    });
  }

  it("Example with 'flood:aep_percent' summary of 100 should pass validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example['summaries']['flood:aep_percent'] = [1, 100];

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, true, JSON.stringify(validate.errors, null, 2));
  });

  const invalidSummaries = [
    { field: 'flood:temporal_coverage', value: 'Baseline', message: 'must be array', path: '/flood:temporal_coverage' },
    {
      field: 'flood:temporal_coverage',
      value: [],
      message: 'must NOT have fewer than 1 items',
      path: '/flood:temporal_coverage',
    },
    {
      field: 'flood:temporal_coverage',
      value: ['Past'],
      message: 'must be equal to one of the allowed values',
      path: '/flood:temporal_coverage/0',
    },
    {
      field: 'flood:aep_percent',
      value: [1, 1],
      message: 'must NOT have duplicate items (items ## 0 and 1 are identical)',
      path: '/flood:aep_percent',
    },
    { field: 'flood:unknown', value: ['value'], message: 'must NOT have additional properties', path: '' },
  ];
  for (const { field, value, message, path } of invalidSummaries) {
    it(`Example with '${field}' summary of ${JSON.stringify(value)} should fail validation`, async () => {
      // given
      const example = JSON.parse(await fs.readFile(examplePath));
      example['summaries'][field] = value;

      // when
      const valid = validate(example);

      // then
      assert.equal(valid, false);
      assert.equal(
        validate.errors.some((error) => error.message === message && error.instancePath === `/summaries${path}`),
        true,
        JSON.stringify(validate.errors),
      );
    });
  }

  it("Example with item property 'flood:aep_percent' should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example['flood:aep_percent'] = 1;

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some(
        (error) => error.message === 'must NOT have additional properties' && error.instancePath === '',
      ),
      true,
      JSON.stringify(validate.errors),
    );
  });
});
