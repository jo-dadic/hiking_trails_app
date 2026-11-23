import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'trails_repository.dart';
import 'trail.dart';
import 'trail_card.dart';
import '../auth/auth_controller.dart';

class TrailsScreen extends StatefulWidget {
  const TrailsScreen({
    super.key,
    required this.repository,
    required this.authController,
  });

  final TrailsRepository repository;
  final AuthController authController;

  @override
  State<TrailsScreen> createState() => _TrailsScreenState();
}

class _TrailsScreenState extends State<TrailsScreen> {
  List<Trail> get _trails => widget.repository.trails;

  Future<void> _openAddTrailScreen() async {
    context.go('/trails/new');
  }

  Future<bool> _confirmDelete(Trail trail) async {
    final shouldDelete = await showDialog<bool>(
      context: context,
      builder: (context) {
        return AlertDialog(
          title: const Text('Delete trail?'),
          content: Text('Are you sure you want to delete ${trail.name}?'),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(context, false);
              },
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                Navigator.pop(context, true);
              },
              child: const Text('Delete'),
            ),
          ],
        );
      },
    );

    return shouldDelete ?? false;
  }

  void _deleteTrail(Trail trail) {
    widget.repository.deleteTrail(trail.id);
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: Listenable.merge([widget.repository, widget.authController]),
      builder: (context, child) {
        return Scaffold(
          appBar: AppBar(
            title: const Text('Hiking Trails App'),
            actions: [
              if (widget.authController.isLoggedIn)
                IconButton(
                  onPressed: _openAddTrailScreen,
                  tooltip: 'Add trail',
                  icon: const Icon(Icons.add),
                )
              else
                TextButton.icon(
                  onPressed: () {
                    context.go('/login');
                  },
                  style: TextButton.styleFrom(
                    foregroundColor: Theme.of(context).colorScheme.onPrimary,
                  ),
                  icon: const Icon(Icons.login),
                  label: const Text('Login'),
                ),
            ],
          ),
          body: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: _trails.length,
            itemBuilder: (context, index) {
              final trail = _trails[index];

              return Dismissible(
                key: ValueKey(trail.id),
                background: Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  color: Colors.red,
                  alignment: Alignment.centerRight,
                  padding: const EdgeInsets.only(right: 16),
                  child: const Icon(Icons.delete, color: Colors.white),
                ),
                confirmDismiss: (direction) {
                  return _confirmDelete(trail);
                },
                onDismissed: (direction) {
                  _deleteTrail(trail);
                },
                child: TrailCard(
                  trail: trail,
                  difficulty: widget.repository.difficultyById(
                    trail.difficultyId,
                  ),
                  onTap: () {
                    context.go('/trails/${trail.id}');
                  },
                ),
              );
            },
          ),
        );
      },
    );
  }
}
