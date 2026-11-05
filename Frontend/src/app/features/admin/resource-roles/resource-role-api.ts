import { Service } from '@angular/core';
import { ResourceRole, ResourceRolePayload } from '../../../core/models/resource-role.model';
import { CrudService } from '../crud';

@Service()
export class ResourceRoleApi extends CrudService<ResourceRole, ResourceRolePayload> {
  protected readonly resource = 'resource-roles';
}
