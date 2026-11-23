import 'package:flutter/foundation.dart';

import 'auth_repository.dart';
import 'auth_session.dart';
import 'auth_user.dart';

class AuthController extends ChangeNotifier {
  AuthController({required this._repository});

  final AuthRepository _repository;

  AuthSession? _session;

  AuthUser? get user => _session?.user;
  String? get token => _session?.token;
  bool get isLoggedIn => _session != null;

  Future<void> login({
    required String identifier,
    required String password,
  }) async {
    final session = await _repository.login(
      identifier: identifier,
      password: password,
    );

    _session = session;
    notifyListeners();
  }

  Future<void> register({
    required String username,
    required String email,
    required String password,
  }) async {
    await _repository.register(
      username: username,
      email: email,
      password: password,
    );

    await login(identifier: email, password: password);
  }

  void logout() {
    _session = null;
    notifyListeners();
  }
}
