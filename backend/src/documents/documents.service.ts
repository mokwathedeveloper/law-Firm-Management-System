import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ActivitiesService } from '../common/activities.service';
import { UploadDocumentInput } from './documents.dto';

@Injectable()
export class DocumentsService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private activities: ActivitiesService,
  ) {}

  async getCaseDocuments(caseId: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('documents').select('*')
      .eq('case_id', caseId).eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async getTenantDocuments(tenantId: string) {
    const { data, error } = await this.supabase
      .from('documents').select('*, case:cases(case_number, title)')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async uploadDocument(input: UploadDocumentInput, tenantId: string, userId: string) {
    const { data, error } = await this.supabase
      .from('documents')
      .insert({ ...input, tenant_id: tenantId, uploaded_by: userId })
      .select().single();
    if (error) throw new BadRequestException(error.message);
    await this.activities.log(tenantId, userId, 'document.uploaded', 'document', data.id, input.case_id, { name: input.name });
    return data;
  }

  async getSignedUrl(documentId: string, tenantId: string) {
    const { data: doc, error: docError } = await this.supabase
      .from('documents').select('storage_path')
      .eq('id', documentId).eq('tenant_id', tenantId).single();
    if (docError || !doc) throw new BadRequestException('Document not found');

    const { data, error } = await this.supabase.storage
      .from('case-documents').createSignedUrl(doc.storage_path, 3600);
    if (error) throw new BadRequestException(error.message);
    return { url: data.signedUrl, expires_at: new Date(Date.now() + 3600000).toISOString() };
  }
}
