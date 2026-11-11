import 'package:flutter/material.dart';
import 'package:frontend_flutter/features/trails/trail_details_screen.dart';
import 'package:go_router/go_router.dart';

import 'features/trails/trails_screen.dart';
import 'features/trails/add_trail_screen.dart';
import 'features/trails/trails_repository.dart';

GoRouter createAppRouter(TrailsRepository repository) {
  return GoRouter(
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => TrailsScreen(repository: repository),
        routes: [
          GoRoute(
            path: 'trails/new',
            builder: (context, state) => AddTrailScreen(repository: repository),
          ),
          GoRoute(
            path: 'trails/:id',
            builder: (context, state) {
              final id = state.pathParameters['id']!;
              final trail = repository.findById(id);

              if (trail == null) {
                return Scaffold(
                  appBar: AppBar(title: const Text('Trail details')),
                  body: const Center(child: Text('Trail not found')),
                );
              }

              return TrailDetailsScreen(trail: trail);
            },
          ),
        ],
      ),
    ],
  );
}
