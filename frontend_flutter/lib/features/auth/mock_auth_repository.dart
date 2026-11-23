import 'auth_repository.dart';
import 'auth_session.dart';
import 'auth_user.dart';

class MockAuthRepository implements AuthRepository {
  final List<_MockAccount> _accounts = [
    _MockAccount(
      user: AuthUser(
        id: 1,
        username: 'josipa',
        email: 'josipa@example.com',
        createdAt: DateTime.utc(2026, 1, 1),
      ),
      password: 'test123',
    ),
  ];

  int _nextUserId = 2;

  @override
  Future<AuthSession> login({
    required String identifier,
    required String password,
  }) async {
    await Future<void>.delayed(const Duration(milliseconds: 500));

    final normalizedIdentifier = identifier.trim().toLowerCase();

    final account = _accounts.where((account) {
      return account.user.username.toLowerCase() == normalizedIdentifier ||
          account.user.email.toLowerCase() == normalizedIdentifier;
    }).firstOrNull;

    if (account == null || account.password != password) {
      throw const AuthException('Invalid credentials');
    }

    return AuthSession(
      token: 'mock-token-${account.user.id}',
      user: account.user,
    );
  }

  @override
  Future<AuthUser> register({
    required String username,
    required String email,
    required String password,
  }) async {
    await Future<void>.delayed(const Duration(milliseconds: 500));

    final normalizedUsername = username.trim();
    final normalizedEmail = email.trim().toLowerCase();

    final usernameTaken = _accounts.any(
      (account) =>
          account.user.username.toLowerCase() ==
          normalizedUsername.toLowerCase(),
    );

    if (usernameTaken) {
      throw const AuthException('Username is already registered');
    }

    final emailTaken = _accounts.any(
      (account) => account.user.email.toLowerCase() == normalizedEmail,
    );

    if (emailTaken) {
      throw const AuthException('Email is already registered');
    }

    final user = AuthUser(
      id: _nextUserId++,
      username: normalizedUsername,
      email: normalizedEmail,
      createdAt: DateTime.now(),
    );

    _accounts.add(_MockAccount(user: user, password: password));

    return user;
  }
}

class _MockAccount {
  const _MockAccount({required this.user, required this.password});

  final AuthUser user;
  final String password;
}
