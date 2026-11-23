import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'app_router.dart';
import 'app_theme.dart';
import 'features/trails/trails_repository.dart';
import 'features/auth/auth_controller.dart';
import 'features/auth/mock_auth_repository.dart';

class TrailBookApp extends StatefulWidget {
  const TrailBookApp({super.key});

  @override
  State<TrailBookApp> createState() => _TrailBookAppState();
}

class _TrailBookAppState extends State<TrailBookApp> {
  late final TrailsRepository _repository;
  late final AuthController _authController;
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();

    _repository = TrailsRepository();

    _authController = AuthController(repository: MockAuthRepository());

    _router = createAppRouter(_repository, _authController);
  }

  @override
  void dispose() {
    _router.dispose();
    _authController.dispose();
    _repository.dispose();

    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Hiking Trails App',
      theme: appTheme,
      routerConfig: _router,
    );
  }
}
