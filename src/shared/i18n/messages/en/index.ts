import { app } from "./app";
import { common } from "./common";
import { error } from "./error";
import { recipe } from "./recipe";
import { status } from "./status";

/**
 * One namespace per functionality, one file each. A new feature adds a file here
 * and the matching file under every other locale — `Messages` makes a missing
 * translation a compile error, not a blank label.
 */
export const en = { app, common, error, recipe, status };

export type Messages = typeof en;
