import { app } from "./app";
import { auth } from "./auth";
import { common } from "./common";
import { digest } from "./digest";
import { error } from "./error";
import { household } from "./household";
import { landing } from "./landing";
import { pantry } from "./pantry";
import { recipe } from "./recipe";
import { shopping } from "./shopping";
import { status } from "./status";
import { telegram } from "./telegram";
import { toast } from "./toast";

/**
 * One namespace per functionality, one file each. A new feature adds a file here
 * and the matching file under every other locale — `Messages` makes a missing
 * translation a compile error, not a blank label.
 */
export const en = {
	app,
	auth,
	common,
	digest,
	error,
	household,
	landing,
	pantry,
	recipe,
	shopping,
	status,
	telegram,
	toast,
};

export type Messages = typeof en;
