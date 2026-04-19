import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type {
  AuthenticatedRequest,
  UserProfile,
} from '../guards/supabase-auth.guard';
export const CurrentUser = createParamDecorator(
  (data: keyof UserProfile | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    return data ? user?.[data] : user;
  },
);
