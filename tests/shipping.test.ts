import test from "node:test";
import { execFileSync } from "node:child_process";

test("RajaOngkir destination and rate requests follow the documented contract", () => {
  // The server-only guard requires the React server condition in this isolated process.
  execFileSync(process.execPath, ["--conditions=react-server", "--input-type=module", "-e", `
    import assert from 'node:assert/strict';
    import { destinations, rates } from './src/lib/commerce/shipping.ts';
    process.env.RAJAONGKIR_API_KEY = 'test-key';
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({ url: String(url), options });
      if (String(url).includes('domestic-destination')) return Response.json({
        meta: { code: 200 }, data: [{ id: 17473, label: 'Jakarta', zip_code: '11450' }]
      });
      return Response.json({ meta: { code: 200 }, data: [
        { code: options.body.get('courier'), service: 'REG', cost: 10000, etd: '1 day' }
      ] });
    };
    assert.deepEqual(await destinations('jakarta'), [{ id: 17473, label: 'Jakarta', postal_code: '11450' }]);
    const result = await rates({ origin_id: 17473, couriers: ['jnt'] }, 17474, 1000);
    assert.deepEqual(result, [{ id: 'jnt:REG', courier: 'jnt', service: 'REG', cost: 10000, etd: '1 day' }]);
    const supported = await rates({ origin_id: 17473, couriers: ['jne', 'jnt', 'lion', 'wahana', 'pickup'] }, 17474, 1000);
    assert.deepEqual(supported.map(option => option.courier), ['jnt', 'lion', 'wahana']);
    assert.deepEqual(calls.slice(2).map(call => call.options.body.get('courier')), ['jnt', 'lion', 'wahana']);
    assert.equal(calls[0].options.headers.key, 'test-key');
    assert.equal(new URL(calls[0].url).searchParams.get('search'), 'jakarta');
    assert.equal(calls[1].options.method, 'POST');
    assert.equal(calls[1].options.body.get('weight'), '1000');
    assert.equal(calls[1].options.body.get('origin'), '17473');
    assert.equal(calls[1].options.body.get('destination'), '17474');
    globalThis.fetch = async () => Response.json({ meta: { code: 400, message: 'Calculate Domestic Shipping Cost not found' }, data: null }, { status: 400 });
    assert.deepEqual(await rates({ origin_id: 17473, couriers: ['jnt'] }, 17474, 1000), []);
    globalThis.fetch = async () => Response.json({ meta: { code: 422, message: 'Invalid Courier' }, data: [] });
    await assert.rejects(rates({ origin_id: 17473, couriers: ['jnt'] }, 17474, 1000), /shipping_unavailable/);
  `], { cwd: process.cwd(), stdio: "pipe" });
});
