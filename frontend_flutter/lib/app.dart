import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'app_router.dart';
import 'app_theme.dart';
import 'features/trails/trails_repository.dart';

class TrailBookApp extends StatefulWidget {
  const TrailBookApp({super.key});

  @override
  State<TrailBookApp> createState() => _TrailBookAppState();
}

class _TrailBookAppState extends State<TrailBookApp> {
  late final TrailsRepository _repository;
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();

    _repository = TrailsRepository();
    _router = createAppRouter(_repository);
  }

  @override
  void dispose() {
    _router.dispose();
    _repository.dispose();

    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'TrailBook',
      theme: appTheme,
      routerConfig: _router,
    );
  }
}
