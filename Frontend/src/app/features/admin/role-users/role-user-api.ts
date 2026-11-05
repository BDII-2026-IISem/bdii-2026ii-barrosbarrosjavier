import { Service } from '@angular/core';
import { RoleUser, RoleUserPayload } from '../../../core/models/role-user.model';
import { CrudService } from '../crud';

@Service()
export class RoleUserApi extends CrudService<RoleUser, RoleUserPayload> {
  protected readonly resource = 'role-users';
}
