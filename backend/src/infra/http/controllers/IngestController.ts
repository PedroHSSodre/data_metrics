import { SaveData, type SaveDataInput } from "../../../application/usecases/saveData";

export type IngestBody = SaveDataInput;

export class IngestController {
  constructor(private readonly saveData: SaveData) {}

  async ingest(body: IngestBody): Promise<{ status: string; id: string }> {
    const output = await this.saveData.execute(body);

    return { status: "success", id: output.id };
  }
}
