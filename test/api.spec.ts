import { APIResponse, expect } from "@playwright/test";
import { test } from "./fixtures/apiFixture";

async function getJson(response: APIResponse) {
  const contentType = response.headers()["content-type"];

  expect(response.status()).toBeLessThan(500);
  expect(contentType).toContain("application/json");

  return response.json();
}

test.describe("GET /v3/b/:id", () => {
  const createdBins: string[] = [];

  test.beforeAll(async ({ authorizedController }) => {
    const response = await authorizedController.createBin({
      sample: "GET test bin",
    });

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    createdBins.push(body.metadata.id);
  });

  test.afterAll(async ({ authorizedController }) => {
    for (const id of createdBins) {
      await authorizedController.deleteBin(id);
    }
  });

  test("GET /b/{id}: check by existing id", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.getBin(createdBins[0]);
    const body = await getJson(response);

    expect(response.status()).toBe(200);
    expect(body.metadata.id).toBe(createdBins[0]);
  });

  test("GET /b/{id}: response contains created record", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.getBin(createdBins[0]);
    const body = await getJson(response);

    expect(response.status()).toBe(200);
    expect(body.record).toMatchObject({
      sample: "GET test bin",
    });
  });

  test("GET /b/{id}: check by invalid id format", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.getBin("TestID");

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test("GET /b/{id}: check by not existing id", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.getBin(
      "111111111111111111111111",
    );

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test("GET /b/{id}: check with invalid X-Master-Key header", async ({
    invalidTokenController,
  }) => {
    const response = await invalidTokenController.getBin(createdBins[0]);

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});

test.describe("POST /v3/b", () => {
  const createdBins: string[] = [];

  test.afterAll(async ({ authorizedController }) => {
    for (const id of createdBins) {
      await authorizedController.deleteBin(id);
    }
  });

  test("POST /b: create a new valid bin", async ({ authorizedController }) => {
    const payload = {
      sample: "POST test bin",
    };

    const response = await authorizedController.createBin(payload);

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record).toMatchObject(payload);
    expect(body.metadata).toHaveProperty("id");

    createdBins.push(body.metadata.id);
  });

  test("POST /b: create bin with nested object", async ({
    authorizedController,
  }) => {
    const payload = {
      user: {
        name: "QA",
        role: "Automation",
      },
    };

    const response = await authorizedController.createBin(payload);

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record.user.name).toBe("QA");
    expect(body.record.user.role).toBe("Automation");

    createdBins.push(body.metadata.id);
  });

  test("POST /b: create bin with array value", async ({
    authorizedController,
  }) => {
    const payload = {
      tools: ["hammer", "pliers", "saw"],
    };

    const response = await authorizedController.createBin(payload);

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record.tools).toContain("hammer");

    createdBins.push(body.metadata.id);
  });

  test("POST /b: create bin with boolean value", async ({
    authorizedController,
  }) => {
    const payload = {
      active: true,
    };

    const response = await authorizedController.createBin(payload);

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record.active).toBe(true);

    createdBins.push(body.metadata.id);
  });

  test("POST /b: request without Content-Type header", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.createBinWithoutHeader({
      sample: "No header",
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});

test.describe("PUT /v3/b/:id", () => {
  const createdBins: string[] = [];

  test.beforeAll(async ({ authorizedController }) => {
    const response = await authorizedController.createBin({
      sample: "PUT test bin",
    });

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    createdBins.push(body.metadata.id);
  });

  test.afterAll(async ({ authorizedController }) => {
    for (const id of createdBins) {
      await authorizedController.deleteBin(id);
    }
  });

  test("PUT /b/{id}: update existing bin", async ({ authorizedController }) => {
    const payload = {
      sample: "Updated PUT bin",
    };

    const response = await authorizedController.updateBin(
      createdBins[0],
      payload,
    );

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record).toMatchObject(payload);
  });

  test("PUT /b/{id}: update bin with nested object", async ({
    authorizedController,
  }) => {
    const payload = {
      user: {
        name: "Updated User",
        role: "QA Engineer",
      },
    };

    const response = await authorizedController.updateBin(
      createdBins[0],
      payload,
    );

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record.user.name).toBe("Updated User");
    expect(body.record.user.role).toBe("QA Engineer");
  });

  test("PUT /b/{id}: update bin with array value", async ({
    authorizedController,
  }) => {
    const payload = {
      skills: ["api", "playwright", "typescript"],
    };

    const response = await authorizedController.updateBin(
      createdBins[0],
      payload,
    );

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record.skills).toContain("playwright");
  });

  test("PUT /b/{id}: update bin with boolean value", async ({
    authorizedController,
  }) => {
    const payload = {
      active: false,
    };

    const response = await authorizedController.updateBin(
      createdBins[0],
      payload,
    );

    expect(response.status()).toBe(200);

    const body = await getJson(response);

    expect(body.record.active).toBe(false);
  });

  test("PUT /b/{id}: update with invalid id format", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.updateBin("TestID", {
      sample: "Invalid id update",
    });

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});

test.describe("DELETE /v3/b/:id", () => {
  const createdBins: string[] = [];

  test.beforeAll(async ({ authorizedController }) => {
    const firstResponse = await authorizedController.createBin({
      sample: "DELETE first test bin",
    });

    expect(firstResponse.status()).toBe(200);

    const firstBody = await getJson(firstResponse);

    createdBins.push(firstBody.metadata.id);

    const secondResponse = await authorizedController.createBin({
      sample: "DELETE second test bin",
    });

    expect(secondResponse.status()).toBe(200);

    const secondBody = await getJson(secondResponse);

    createdBins.push(secondBody.metadata.id);
  });

  test.afterAll(async ({ authorizedController }) => {
    for (const id of createdBins) {
      await authorizedController.deleteBin(id);
    }
  });

  test("DELETE /b/{id}: delete existing bin", async ({
    authorizedController,
  }) => {
    const binId = createdBins[0];

    const response = await authorizedController.deleteBin(binId);

    expect(response.status()).toBe(200);
  });

  test("DELETE /b/{id}: deleted bin cannot be retrieved", async ({
    authorizedController,
  }) => {
    const binId = createdBins[1];
    const deleteResponse = await authorizedController.deleteBin(binId);
    expect(deleteResponse.status()).toBe(200);
    const getResponse = await authorizedController.getBin(binId);
    expect(getResponse.status()).toBeGreaterThanOrEqual(400);
  });

  test("DELETE /b/{id}: delete with invalid id format", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.deleteBin("TestID");
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test("DELETE /b/{id}: delete with not existing id", async ({
    authorizedController,
  }) => {
    const response = await authorizedController.deleteBin(
      "111111111111111111111111",
    );
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test("DELETE /b/{id}: delete request with invalid token", async ({
    invalidTokenController,
  }) => {
    const response = await invalidTokenController.deleteBin(createdBins[0]);
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});
