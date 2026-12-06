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

  it("Example with non-array 'flood:output_type' summary should fail validation", async () => {
    // given
    const example = JSON.parse(await fs.readFile(examplePath));
    example['summaries']['flood:output_type'] = 'Flood extent';

    // when
    const valid = validate(example);

    // then
    assert.equal(valid, false);
    assert.equal(
      validate.errors.some(
        (error) => error.message === 'must be array' && error.instancePath === '/summaries/flood:output_type',
      ),
      true,
      JSON.stringify(validate.errors),
    );
  });
});
