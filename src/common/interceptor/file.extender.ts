import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class FileExtender implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    // req.file['projCd'] = req.body.projCd
    //console.log(`file extender req body=>${JSON.stringify(req.body.info)}`);

    return next.handle();
  }
}
