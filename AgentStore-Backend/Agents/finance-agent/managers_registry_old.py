try:
    from Modules.Reporting_Module import ReportingTeam
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import Reporting Module: {e}")
    ReportingTeam = None

try:
    from Modules.Accountant_Module import AccountantTeam
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import Accountant Module: {e}")
    AccountantTeam = None

try:
    from Modules.Tax_Specialist_Module import TaxSpecialistTeam
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import Tax Specialist Module: {e}")
    TaxSpecialistTeam = None

try:
    from Modules.Treasury_Finance_Module import Treasury_Finance_Team
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import Treasury Finance Module: {e}")
    Treasury_Finance_Team = None

try:
    from Modules.ALM import ALM_Team
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import ALM Module: {e}")
    ALM_Team = None

try:
    from Modules.ESG_Module import ESG_Manager_Agent
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import ESG Module: {e}")
    ESG_Manager_Agent = None

try:
    from Modules.Actuarial_Modeling_Module import Actuarial_Modeling_Team
except (ImportError, TypeError, NameError, ValueError) as e:
    print(f"Warning: Could not import Actuarial Modeling Module: {e}")
    Actuarial_Modeling_Team = None

try:
    from Modules.CSRD_Module import CSRD_Team
except ImportError as e:
    print(f"Warning: Could not import CSRD Module: {e}")
    CSRD_Team = None

MANAGER_BY_MODULE = {}

if ReportingTeam:
    MANAGER_BY_MODULE["reporting"] = ReportingTeam
if AccountantTeam:
    MANAGER_BY_MODULE["accounting"] = AccountantTeam
if TaxSpecialistTeam:
    MANAGER_BY_MODULE["tax"] = TaxSpecialistTeam
if Treasury_Finance_Team:
    MANAGER_BY_MODULE["treasury"] = Treasury_Finance_Team
if ALM_Team:
    MANAGER_BY_MODULE["alm"] = ALM_Team
if ESG_Manager_Agent:
    MANAGER_BY_MODULE["esg"] = ESG_Manager_Agent
if Actuarial_Modeling_Team:
    MANAGER_BY_MODULE["actuarial"] = Actuarial_Modeling_Team
if CSRD_Team:
    MANAGER_BY_MODULE["csrd"] = CSRD_Team

print(f"Finance Agent - Loaded {len(MANAGER_BY_MODULE)} modules: {list(MANAGER_BY_MODULE.keys())}")
