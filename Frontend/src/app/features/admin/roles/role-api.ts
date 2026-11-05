import { Service } from '@angular/core';
import { Role, RolePayload } from '../../../core/models/role.model';
import { CrudService } from '../crud';

@Service()
export class RoleApi extends CrudService<Role, RolePayload> {
  protected readonly resource = 'roles';
}
