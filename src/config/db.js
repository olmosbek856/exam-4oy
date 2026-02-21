import { connect } from "mongoose";
import { config } from "./index.js";

export async function database() {
  try {
    await connect(config.MONGO_URI);
    console.log("database connected");
  } catch (error) {
    console.log("error on connecting to db", error);
  }
}
