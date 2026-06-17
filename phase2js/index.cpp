#include <iostream>
        cin >> choice;

        switch(choice) {

            case 1: {
                Patient p;
                p.addPatient();
                break;
            }

            case 2:
                viewPatients();
                break;

            case 3:
                searchPatient();
                break;

            case 4: {
                Doctor d;
                d.addDoctor();
                break;
            }

            case 5:
                viewDoctors();
                break;

            case 6: {
                Appointment a;
                a.bookAppointment();
                break;
            }

            case 7:
                viewAppointments();
                break;

            case 8: {
                HospitalBill bill;
                bill.generateBill();
                break;
            }

            case 9:
                cout << "\nThank You Sachin Dahiya!\n";
                break;

            default:
                cout << "\nInvalid Choice! Try Again.\n";
        }

    } while(choice != 9);

    return 0;
}