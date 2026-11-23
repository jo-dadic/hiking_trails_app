import 'package:flutter/material.dart';
import 'package:frontend_flutter/features/trails/trail_details_screen.dart';
import 'package:go_router/go_router.dart';

import 'features/trails/trails_screen.dart';
import 'features/trails/add_trail_screen.dart';
import 'features/trails/trails_repository.dart';
import 'features/auth/auth_controller.dart';
import 'features/auth/login_screen.dart';

GoRouter createAppRouter(
  TrailsRepository repository,
  AuthController authController,
) {
  return GoRouter(
    refreshListenable: authController,
    redirect: (context, state) {
      final isAddingTrail = state.uri.path == '/trails/new';

      if (isAddingTrail && !authController.isLoggedIn) {
        return '/';
      }

      if (state.uri.path == '/login' && authController.isLoggedIn) {
        return '/';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => TrailsScreen(
          repository: repository,
          authController: authController,
        ),
        routes: [
          GoRoute(
            path: 'login',
            builder: (context, state) =>
                LoginScreen(authController: authController),
          ),
          GoRoute(
            path: 'trails/new',
            builder: (context, state) => AddTrailScreen(
              repository: repository,
              authController: authController,
            ),
          ),
          GoRoute(
            path: 'trails/:id',
            builder: (context, state) {
              final id = state.pathParameters['id']!;
              final trail = repository.findById(int.tryParse(id) ?? -1);

              if (trail == null) {
                return Scaffold(
                  appBar: AppBar(title: const Text('Trail details')),
                  body: const Center(child: Text('Trail not found')),
                );
              }

              return TrailDetailsScreen(
                trail: trail,
                difficulty: repository.difficultyById(trail.difficultyId),
              );
            },
          ),
        ],
      ),
    ],
  );
}
