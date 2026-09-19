import * as idbKeyval from "idb-keyval";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createIdbPersister } from "./persist-client";

vi.mock("idb-keyval");

describe("createIdbPersister", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("persists client to idb-keyval", async () => {
		const persister = createIdbPersister("TEST_CACHE");
		const mockClient = {
			timestamp: Date.now(),
			buster: "v1",
			clientState: { queries: [], mutations: [] },
		};

		await persister.persistClient(mockClient as never);
		expect(idbKeyval.set).toHaveBeenCalledWith("TEST_CACHE", mockClient);
	});

	it("restores client from idb-keyval", async () => {
		const persister = createIdbPersister("TEST_CACHE");
		const mockClient = {
			timestamp: Date.now(),
			buster: "v1",
			clientState: { queries: [], mutations: [] },
		};
		vi.spyOn(idbKeyval, "get").mockResolvedValue(mockClient);

		const restored = await persister.restoreClient();
		expect(restored).toEqual(mockClient);
		expect(idbKeyval.get).toHaveBeenCalledWith("TEST_CACHE");
	});

	it("removes client from idb-keyval", async () => {
		const persister = createIdbPersister("TEST_CACHE");
		await persister.removeClient();
		expect(idbKeyval.del).toHaveBeenCalledWith("TEST_CACHE");
	});
});
