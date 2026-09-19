import { onlineManager } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	getOnlineStatusSnapshot,
	getServerOnlineSnapshot,
	subscribeToOnlineStatus,
} from "./use-online-status";

describe("use-online-status", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	afterEach(() => {
		onlineManager.setOnline(true);
	});

	it("returns true on server snapshot", () => {
		expect(getServerOnlineSnapshot()).toBe(true);
	});

	it("falls back to onlineManager when navigator is undefined", () => {
		onlineManager.setOnline(true);
		expect(getOnlineStatusSnapshot()).toBe(true);

		onlineManager.setOnline(false);
		expect(getOnlineStatusSnapshot()).toBe(false);
	});

	it("subscribes to onlineManager when window is undefined", () => {
		const cb = vi.fn();
		const unsubscribe = subscribeToOnlineStatus(cb);

		onlineManager.setOnline(false);
		expect(cb).toHaveBeenCalled();

		unsubscribe();
	});
});
