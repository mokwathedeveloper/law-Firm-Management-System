import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ActivitiesService } from '../common/activities.service';
import { UploadDocumentInput } from './documents.dto';

@Injectable()
export class DocumentsService {
  private readonly MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
  private readonly ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png'];

  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private activities: ActivitiesService,
  ) {}

  async getCaseDocuments(caseId: string, tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('documents')
      .select('id, case_id, name, type, storage_path, size_bytes, uploaded_by, created_at')
      .eq('case_id', caseId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async getTenantDocuments(tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('documents')
      .select('id, name, type, storage_path, size_bytes, uploaded_by, created_at, case_id, case:cases(case_number, title)')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async uploadDocument(input: UploadDocumentInput, tenantId: string, userId: string) {
    // 1. Validate File Size (if provided)
    if (input.size_bytes && input.size_bytes > this.MAX_FILE_SIZE) {
      throw new BadRequestException(`File size exceeds the 20MB limit. (Got: ${(input.size_bytes / (1024 * 1024)).toFixed(2)}MB)`);
    }

    // 2. Validate File Extension
    const ext = input.name.toLowerCase().substring(input.name.lastIndexOf('.'));
    if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
      throw new BadRequestException(`File type ${ext} is not allowed. Supported: ${this.ALLOWED_EXTENSIONS.join(', ')}`);
    }

    // 3. Validate storage path starts with caseId to match RLS requirements
    if (!input.storage_path.startsWith(`${input.case_id}/`)) {
      throw new BadRequestException('Invalid storage path. Must start with case ID.');
    }

    const { data, error } = await this.supabase
      .from('documents')
      .insert({ ...input, tenant_id: tenantId, uploaded_by: userId })
      .select().single();
    if (error) throw new BadRequestException(error.message);
    await this.activities.log(tenantId, userId, 'document.uploaded', 'document', data.id, input.case_id, { name: input.name });
    return data;
  }

  async getSignedUrl(documentId: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('documents').select('storage_path')
      .eq('id', documentId);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data: doc, error: docError } = await query.single();
    if (docError || !doc) throw new BadRequestException('Document not found');

    const { data, error } = await this.supabase.storage
      .from('case-documents').createSignedUrl(doc.storage_path, 3600);
    if (error) throw new BadRequestException(error.message);
    return { url: data.signedUrl, expires_at: new Date(Date.now() + 3600000).toISOString() };
  }
}
