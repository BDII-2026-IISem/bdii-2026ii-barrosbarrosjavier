import { Service } from '@angular/core';
import { Resource, ResourcePayload } from '../../../core/models/resource.model';
import { CrudService } from '../crud';

@Service()
export class ResourceApi extends CrudService<Resource, ResourcePayload> {
  protected readonly resource = 'resources';
}
