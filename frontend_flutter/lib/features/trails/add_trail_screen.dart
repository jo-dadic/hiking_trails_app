import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_controller.dart';
import 'new_trail.dart';
import 'trails_repository.dart';

class AddTrailScreen extends StatefulWidget {
  const AddTrailScreen({
    super.key,
    required this.repository,
    required this.authController,
  });

  final TrailsRepository repository;
  final AuthController authController;

  @override
  State<AddTrailScreen> createState() => _AddTrailScreenState();
}

class _AddTrailScreenState extends State<AddTrailScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _locationController = TextEditingController();
  final _distanceController = TextEditingController();
  final _durationController = TextEditingController();
  final _elevationGainController = TextEditingController();
  final _descriptionController = TextEditingController();

  int? _difficultyId;

  @override
  void dispose() {
    _nameController.dispose();
    _locationController.dispose();
    _distanceController.dispose();
    _durationController.dispose();
    _elevationGainController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  void _submitForm() {
    final isValid = _formKey.currentState!.validate();

    if (!isValid) {
      return;
    }

    final trail = NewTrail(
      name: _nameController.text.trim(),
      location: _locationController.text.trim(),
      distanceKm: double.parse(_distanceController.text),
      durationMinutes: int.parse(_durationController.text),
      elevationGainMeters: int.tryParse(_elevationGainController.text.trim()),
      difficultyId:
          _difficultyId ?? widget.repository.difficultyLevels.first.id,
      description: _descriptionController.text.trim().isEmpty
          ? null
          : _descriptionController.text.trim(),
    );

    widget.repository.addTrail(
      trail,
      author: widget.authController.user?.username,
    );
    context.go('/');
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;

    return Scaffold(
      appBar: AppBar(title: const Text('Add trail')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(18),
          children: [
            TextFormField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: 'Name'),
              maxLength: 150,
              validator: (value) {
                if (value == null || value.trim().isEmpty) {
                  return 'Name is required';
                }

                return null;
              },
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _locationController,
              decoration: const InputDecoration(labelText: 'Location'),
              maxLength: 255,
              validator: (value) {
                if (value == null || value.trim().isEmpty) {
                  return 'Location is required';
                }

                return null;
              },
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _distanceController,
              decoration: const InputDecoration(labelText: 'Distance in km'),
              keyboardType: TextInputType.number,
              validator: (value) {
                final distance = double.tryParse(value ?? '');

                if (distance == null ||
                    !distance.isFinite ||
                    distance <= 0 ||
                    distance > 9999.99) {
                  return 'Enter a distance greater than 0 and at most 9999.99 km';
                }

                return null;
              },
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _durationController,
              decoration: const InputDecoration(
                labelText: 'Duration in minutes',
              ),
              keyboardType: TextInputType.number,
              validator: (value) {
                final duration = int.tryParse(value ?? '');

                if (duration == null ||
                    duration <= 0 ||
                    duration > 2147483647) {
                  return 'Enter duration in minutes';
                }

                return null;
              },
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _elevationGainController,
              decoration: const InputDecoration(
                labelText: 'Elevation gain in meters',
              ),
              keyboardType: TextInputType.number,
              validator: (value) {
                if (value == null || value.trim().isEmpty) return null;
                final elevationGain = int.tryParse(value);

                if (elevationGain == null ||
                    elevationGain < 0 ||
                    elevationGain > 2147483647) {
                  return 'Enter elevation gain';
                }

                return null;
              },
            ),
            const SizedBox(height: 14),
            DropdownButtonFormField<int>(
              initialValue:
                  _difficultyId ?? widget.repository.difficultyLevels.first.id,
              decoration: const InputDecoration(labelText: 'Difficulty'),
              iconEnabledColor: colorScheme.primary,
              items: widget.repository.difficultyLevels.map((difficulty) {
                return DropdownMenuItem(
                  value: difficulty.id,
                  child: Text(difficulty.label),
                );
              }).toList(),
              onChanged: (value) {
                if (value == null) {
                  return;
                }

                setState(() {
                  // setState kaže Flutteru da ponovno izgradi (ovaj) widget, jer se stanje promijenilo
                  _difficultyId = value;
                });
              },
            ),
            const SizedBox(height: 14),
            TextFormField(
              controller: _descriptionController,
              decoration: const InputDecoration(labelText: 'Description'),
              maxLines: 4,
            ),
            const SizedBox(height: 28),
            SizedBox(
              height: 52,
              width: double.infinity,
              child: FilledButton(
                onPressed: _submitForm,
                child: const Text('Save trail'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
