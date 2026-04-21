import { BadRequestException, UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { Role } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { SessionAuthGuard } from '../auth/session-auth.guard';
import { UsersService } from './users.service';

@Resolver()
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => GraphQLJSON)
  adminUsers(
    @Args('page', { type: () => Int, defaultValue: 1 }) page: number,
    @Args('limit', { type: () => Int, defaultValue: 20 }) limit: number,
    @Args('q', { nullable: true, type: () => String }) q?: string,
    @Args('sort', { nullable: true, type: () => String }) sort?: string,
  ) {
    return this.usersService.listLearners(page, limit, q, sort);
  }

  @Query(() => GraphQLJSON)
  adminUser(@Args('id') id: string) {
    return this.usersService.getLearnerDetail(id);
  }

  @Mutation(() => GraphQLJSON)
  adminCreateLearner(
    @Args('email') email: string,
    @Args('password') password: string,
  ) {
    return this.usersService.createLearner(email ?? '', password ?? '');
  }

  @Mutation(() => GraphQLJSON)
  adminSetLearnerPassword(
    @Args('id') id: string,
    @Args('password') password: string,
  ) {
    return this.usersService.setLearnerPassword(id, password ?? '');
  }

  @Mutation(() => GraphQLJSON)
  adminSetLearnerActive(
    @Args('id') id: string,
    @Args('active') active: boolean,
  ) {
    if (typeof active !== 'boolean') {
      throw new BadRequestException('active must be a boolean');
    }
    return this.usersService.setLearnerActive(id, active);
  }

  @Mutation(() => GraphQLJSON)
  adminDeleteLearner(@Args('id') id: string) {
    return this.usersService.deleteLearner(id);
  }
}
