import type { AxiosInstance } from 'axios';
import type {
  DataPackV1,
  ExportDataPackQuery,
  ImportDataPackInput,
  ImportDataPackResponse,
  ValidateDataPackInput,
  ValidateDataPackResponse,
} from '@contracts';

export function createDataTransferClient(http: AxiosInstance) {
  return {
    async exportPack(universeId: string, query?: ExportDataPackQuery): Promise<DataPackV1> {
      const { data } = await http.get<DataPackV1>(
        `/universes/${encodeURIComponent(universeId)}/export`,
        {
          ...(query !== undefined ? { params: query } : {}),
        },
      );
      return data;
    },

    async validatePack(payload: ValidateDataPackInput): Promise<ValidateDataPackResponse> {
      const { data } = await http.post<ValidateDataPackResponse>(
        '/data-transfer/validate',
        payload,
      );
      return data;
    },

    async importPack(payload: ImportDataPackInput): Promise<ImportDataPackResponse> {
      const { data } = await http.post<ImportDataPackResponse>('/data-transfer/import', payload);
      return data;
    },
  };
}
