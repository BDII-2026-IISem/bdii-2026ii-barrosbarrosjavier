import { Service } from '@angular/core';
import { User, UserPayload } from '../../../core/models/user.model';
import { CrudService } from '../crud';

@Service()
export class UserApi extends CrudService<User, UserPayload> {
  protected readonly resource = 'users';
}
