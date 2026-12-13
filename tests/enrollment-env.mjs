// Fake credentials for isolated tests. Never load production enrollment secrets in tests.
process.env.PPCHS_STUDENT_JOIN_PASSWORD = 'test-high-join';
process.env.AVM_STUDENT_JOIN_PASSWORD = 'test-avm-join';
process.env.WEST_STUDENT_JOIN_PASSWORD = 'test-west-join';
process.env.CENTRAL_STUDENT_JOIN_PASSWORD = 'test-central-join';
process.env.RCSA_STUDENT_JOIN_PASSWORD = 'test-rcsa-join';
process.env.RCSA_INSTRUCTOR_INVITE_PASSWORD = 'test-rcsa-invite';
process.env.SIHS_STUDENT_JOIN_PASSWORD = 'test-sihs-join';
process.env.SIHS_INSTRUCTOR_INVITE_PASSWORD = 'test-sihs-invite';
process.env.LAWRENCE_ACADEMY_STUDENT_JOIN_PASSWORD = 'test-lawrence-join';
process.env.LAWRENCE_ACADEMY_INSTRUCTOR_INVITE_PASSWORD = 'test-lawrence-invite';
process.env.TIMBERLINE_MS_STUDENT_JOIN_PASSWORD = 'test-timberline-join';
process.env.TIMBERLINE_MS_INSTRUCTOR_INVITE_PASSWORD = 'test-timberline-invite';
process.env.CETA_STUDENT_JOIN_PASSWORD = 'test-ceta-join';
process.env.CETA_INSTRUCTOR_INVITE_PASSWORD = 'test-ceta-invite';
